package com.guntingsini.queue;

import com.guntingsini.barber.Barber;
import com.guntingsini.barber.BarberRepository;
import com.guntingsini.customer.Customer;
import com.guntingsini.customer.CustomerRepository;
import com.guntingsini.customer.PhoneNormalizer;
import com.guntingsini.service.ShopServiceItem;
import com.guntingsini.service.ShopServiceItemRepository;
import com.guntingsini.shop.Shop;
import com.guntingsini.shop.ShopRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PublicQueueService {
    private static final int AVG_MINUTES_PER_CUSTOMER = 20;
    private static final List<QueueStatus> ACTIVE_QUEUE_STATUSES = List.of(
            QueueStatus.WAITING,
            QueueStatus.CALLED,
            QueueStatus.IN_PROGRESS
    );

    private final ShopRepository shopRepository;
    private final BarberRepository barberRepository;
    private final ShopServiceItemRepository serviceItemRepository;
    private final CustomerRepository customerRepository;
    private final QueueTicketRepository queueTicketRepository;
    private final QueueTicketServiceItemRepository queueTicketServiceItemRepository;

    public PublicQueueService(
            ShopRepository shopRepository,
            BarberRepository barberRepository,
            ShopServiceItemRepository serviceItemRepository,
            CustomerRepository customerRepository,
            QueueTicketRepository queueTicketRepository,
            QueueTicketServiceItemRepository queueTicketServiceItemRepository
    ) {
        this.shopRepository = shopRepository;
        this.barberRepository = barberRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.customerRepository = customerRepository;
        this.queueTicketRepository = queueTicketRepository;
        this.queueTicketServiceItemRepository = queueTicketServiceItemRepository;
    }

    @Transactional(readOnly = true)
    public QueueSummaryResponse getQueueSummary(String slug) {
        Shop shop = findActiveShop(slug);
        LocalDate today = LocalDate.now(ZoneId.of(shop.getTimezone()));

        List<Barber> barbers = barberRepository.findByShopIdAndIsActiveTrueOrderByDisplayNameAsc(shop.getShopId());
        Map<UUID, String> barberNames = barbers.stream()
                .collect(Collectors.toMap(Barber::getBarberId, Barber::getDisplayName));
        long activeChairs = Math.max(1, barbers.stream().filter(Barber::isAvailable).count());

        List<QueueTicket> activeTickets = queueTicketRepository
                .findByShopIdAndQueueDateAndStatusInOrderByQueueNumberAsc(
                        shop.getShopId(), today, ACTIVE_QUEUE_STATUSES
                );

        List<String> nowServing = activeTickets.stream()
                .filter(t -> t.getStatus() == QueueStatus.CALLED || t.getStatus() == QueueStatus.IN_PROGRESS)
                .map(QueueTicket::formatLabel)
                .toList();

        List<QueueSummaryResponse.PublicQueueEntry> waitingTickets = activeTickets.stream()
                .filter(t -> t.getStatus() == QueueStatus.WAITING)
                .map(t -> new QueueSummaryResponse.PublicQueueEntry(
                        t.formatLabel(),
                        t.getStatus(),
                        t.getBarberId() == null ? "Any Available Barber" : barberNames.getOrDefault(t.getBarberId(), "Barber")
                ))
                .toList();

        int waitingCount = waitingTickets.size();
        int estimatedWait = estimateWaitMinutes(waitingCount, activeChairs);

        return new QueueSummaryResponse(
                shop.getName(),
                today,
                waitingCount,
                estimatedWait,
                nowServing,
                waitingTickets
        );
    }

    @Transactional
    public QueueTicketResponse joinQueue(String slug, JoinQueueRequest request) {
        Shop shop = findActiveShop(slug);
        return createTicket(shop, request, QueueSource.CUSTOMER_QR);
    }

    @Transactional
    public QueueTicketResponse createTicket(Shop shop, JoinQueueRequest request, QueueSource source) {
        Barber preferredBarber = null;
        if (request.barberId() != null) {
            preferredBarber = barberRepository.findByBarberIdAndShopIdAndIsActiveTrue(request.barberId(), shop.getShopId())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Barber not found in this shop"));
        }

        Set<UUID> uniqueServiceIds = new LinkedHashSet<>(request.serviceIds());
        List<ShopServiceItem> services = serviceItemRepository
                .findByShopIdAndServiceIdInAndIsActiveTrue(shop.getShopId(), uniqueServiceIds);

        if (services.size() != uniqueServiceIds.size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "One or more selected services are invalid or inactive");
        }

        String cleanName = request.guestName().trim();
        UUID customerId = null;
        if (request.phoneNumber() != null && !request.phoneNumber().isBlank()) {
            String normalizedPhone = PhoneNormalizer.normalize(request.phoneNumber());
            Customer customer = customerRepository.findByShopIdAndPhoneNumber(shop.getShopId(), normalizedPhone)
                    .map(existing -> {
                        existing.updateContact(cleanName, null);
                        return existing;
                    })
                    .orElseGet(() -> customerRepository.save(
                            new Customer(shop.getShopId(), normalizedPhone, cleanName, null)
                    ));
            customerId = customer.getCustomerId();
        }

        LocalDate today = LocalDate.now(ZoneId.of(shop.getTimezone()));
        QueueTicket savedTicket = saveNextNumberWithRetry(
                shop.getShopId(),
                today,
                customerId,
                cleanName,
                preferredBarber == null ? null : preferredBarber.getBarberId(),
                source
        );

        UUID savedTicketId = savedTicket.getQueueTicketId();
        List<QueueTicketServiceItem> joinRows = services.stream()
                .map(s -> new QueueTicketServiceItem(savedTicketId, s.getServiceId()))
                .toList();
        queueTicketServiceItemRepository.saveAll(joinRows);

        return buildTicketResponse(savedTicket, shop, preferredBarber, services);
    }

    @Transactional(readOnly = true)
    public QueueTicketResponse getTicketStatus(UUID ticketId) {
        QueueTicket ticket = queueTicketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Queue ticket not found"));
        Shop shop = shopRepository.findById(ticket.getShopId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop not found"));
        Barber barber = ticket.getBarberId() == null
                ? null
                : barberRepository.findById(ticket.getBarberId()).orElse(null);

        List<UUID> serviceIds = queueTicketServiceItemRepository.findByQueueTicketId(ticket.getQueueTicketId())
                .stream()
                .map(QueueTicketServiceItem::getServiceId)
                .toList();
        List<ShopServiceItem> services = serviceItemRepository.findAllById(serviceIds);

        return buildTicketResponse(ticket, shop, barber, services);
    }

    private QueueTicket saveNextNumberWithRetry(
            UUID shopId,
            LocalDate today,
            UUID customerId,
            String guestName,
            UUID barberId,
            QueueSource source
    ) {
        for (int attempt = 0; attempt < 3; attempt++) {
            int nextNumber = queueTicketRepository.findMaxQueueNumber(shopId, today) + 1;
            try {
                return queueTicketRepository.saveAndFlush(
                        new QueueTicket(shopId, today, nextNumber, customerId, guestName, barberId, source)
                );
            } catch (DataIntegrityViolationException ex) {
                if (attempt == 2) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Queue is busy — please try joining again.");
                }
            }
        }
        throw new ResponseStatusException(HttpStatus.CONFLICT, "Unable to issue queue number");
    }

    private QueueTicketResponse buildTicketResponse(
            QueueTicket ticket,
            Shop shop,
            Barber barber,
            List<ShopServiceItem> services
    ) {
        long activeChairs = Math.max(1, barberRepository
                .findByShopIdAndIsActiveTrueOrderByDisplayNameAsc(shop.getShopId())
                .stream()
                .filter(Barber::isAvailable)
                .count());

        long aheadCount = ticket.getStatus() == QueueStatus.WAITING
                ? queueTicketRepository.countByShopIdAndQueueDateAndStatusAndQueueNumberLessThan(
                shop.getShopId(), ticket.getQueueDate(), QueueStatus.WAITING, ticket.getQueueNumber())
                : 0;

        int totalDuration = services.stream().mapToInt(ShopServiceItem::getDurationMinutes).sum();
        BigDecimal totalPrice = services.stream()
                .map(ShopServiceItem::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<QueueTicketResponse.QueueServiceItem> serviceDtos = services.stream()
                .map(s -> new QueueTicketResponse.QueueServiceItem(
                        s.getServiceId(), s.getName(), s.getPrice(), s.getDurationMinutes()))
                .toList();

        return new QueueTicketResponse(
                ticket.getQueueTicketId(),
                ticket.formatLabel(),
                ticket.getQueueNumber(),
                ticket.getQueueDate(),
                ticket.getStatus(),
                ticket.getSource(),
                ticket.getGuestName(),
                barber == null ? null : barber.getBarberId(),
                barber == null ? "Any Available Barber" : barber.getDisplayName(),
                aheadCount,
                estimateWaitMinutes((int) aheadCount, activeChairs),
                totalDuration,
                totalPrice,
                serviceDtos,
                ticket.getJoinedAt(),
                ticket.getCalledAt()
        );
    }

    private int estimateWaitMinutes(int peopleAhead, long activeChairs) {
        if (peopleAhead <= 0) {
            return 0;
        }
        return (int) Math.ceil((peopleAhead * (double) AVG_MINUTES_PER_CUSTOMER) / activeChairs);
    }

    private Shop findActiveShop(String slug) {
        return shopRepository.findBySlugAndIsActiveTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Shop not found: " + slug));
    }
}