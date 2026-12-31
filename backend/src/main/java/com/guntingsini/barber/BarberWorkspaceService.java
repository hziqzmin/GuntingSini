package com.guntingsini.barber;

import com.guntingsini.booking.Booking;
import com.guntingsini.booking.BookingRepository;
import com.guntingsini.booking.BookingServiceItem;
import com.guntingsini.booking.BookingServiceItemRepository;
import com.guntingsini.booking.BookingStatus;
import com.guntingsini.customer.Customer;
import com.guntingsini.customer.CustomerRepository;
import com.guntingsini.queue.JoinQueueRequest;
import com.guntingsini.queue.PublicQueueService;
import com.guntingsini.queue.QueueSource;
import com.guntingsini.queue.QueueStatus;
import com.guntingsini.queue.QueueTicket;
import com.guntingsini.queue.QueueTicketRepository;
import com.guntingsini.queue.QueueTicketResponse;
import com.guntingsini.queue.QueueTicketServiceItem;
import com.guntingsini.queue.QueueTicketServiceItemRepository;
import com.guntingsini.service.ShopServiceItem;
import com.guntingsini.service.ShopServiceItemRepository;
import com.guntingsini.shop.Shop;
import com.guntingsini.shop.ShopRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BarberWorkspaceService {
    private final ShopRepository shopRepository;
    private final BarberRepository barberRepository;
    private final ShopServiceItemRepository serviceItemRepository;
    private final CustomerRepository customerRepository;
    private final BookingRepository bookingRepository;
    private final BookingServiceItemRepository bookingServiceItemRepository;
    private final QueueTicketRepository queueTicketRepository;
    private final QueueTicketServiceItemRepository queueTicketServiceItemRepository;
    private final PublicQueueService publicQueueService;

    public BarberWorkspaceService(
            ShopRepository shopRepository,
            BarberRepository barberRepository,
            ShopServiceItemRepository serviceItemRepository,
            CustomerRepository customerRepository,
            BookingRepository bookingRepository,
            BookingServiceItemRepository bookingServiceItemRepository,
            QueueTicketRepository queueTicketRepository,
            QueueTicketServiceItemRepository queueTicketServiceItemRepository,
            PublicQueueService publicQueueService
    ) {
        this.shopRepository = shopRepository;
        this.barberRepository = barberRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.customerRepository = customerRepository;
        this.bookingRepository = bookingRepository;
        this.bookingServiceItemRepository = bookingServiceItemRepository;
        this.queueTicketRepository = queueTicketRepository;
        this.queueTicketServiceItemRepository = queueTicketServiceItemRepository;
        this.publicQueueService = publicQueueService;
    }

    @Transactional(readOnly = true)
    public BarberScheduleResponse getTodaySchedule(UUID shopId, UUID callerBarberId, boolean onlyMine) {
        Shop shop = findShop(shopId);
        ZoneId shopZone = ZoneId.of(shop.getTimezone());
        LocalDate today = LocalDate.now(shopZone);

        Instant dayStart = today.atStartOfDay(shopZone).toInstant();
        Instant dayEnd = today.plusDays(1).atStartOfDay(shopZone).toInstant();

        Map<UUID, String> barberNames = barberRepository
                .findByShopIdAndIsActiveTrueOrderByDisplayNameAsc(shopId)
                .stream()
                .collect(Collectors.toMap(Barber::getBarberId, Barber::getDisplayName));

        List<Booking> bookings = bookingRepository
                .findByShopIdAndStartTimeGreaterThanEqualAndStartTimeLessThanOrderByStartTimeAsc(
                        shopId, dayStart, dayEnd
                );

        if (onlyMine && callerBarberId != null) {
            bookings = bookings.stream()
                    .filter(b -> callerBarberId.equals(b.getBarberId()))
                    .toList();
        }

        List<BarberScheduleResponse.StaffBookingItem> bookingItems = bookings.stream()
                .map(b -> toStaffBookingItem(b, barberNames))
                .toList();

        List<QueueTicket> queueTickets = queueTicketRepository
                .findByShopIdAndQueueDateOrderByQueueNumberAsc(shopId, today);

        if (onlyMine && callerBarberId != null) {
            queueTickets = queueTickets.stream()
                    .filter(t -> t.getBarberId() == null || callerBarberId.equals(t.getBarberId()))
                    .toList();
        }

        List<BarberScheduleResponse.StaffQueueItem> queueItems = queueTickets.stream()
                .map(t -> toStaffQueueItem(t, barberNames))
                .toList();

        return new BarberScheduleResponse(today, shop.getTimezone(), bookingItems, queueItems);
    }

    @Transactional
    public QueueTicketResponse addManualWalkIn(UUID shopId, JoinQueueRequest request) {
        Shop shop = findShop(shopId);
        return publicQueueService.createTicket(shop, request, QueueSource.BARBER_MANUAL);
    }

    @Transactional
    public BarberScheduleResponse.StaffQueueItem handleQueueAction(
            UUID shopId,
            UUID callerBarberId,
            UUID ticketId,
            String action
    ) {
        QueueTicket ticket = queueTicketRepository.findByQueueTicketIdAndShopId(ticketId, shopId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Queue ticket not found"));

        QueueStatus current = ticket.getStatus();
        switch (action.toLowerCase()) {
            case "call" -> {
                if (current != QueueStatus.WAITING && current != QueueStatus.SKIPPED) {
                    throw conflict("Cannot call ticket in status: " + current);
                }
                ticket.markCalled(callerBarberId, Instant.now());
            }
            case "start" -> {
                if (current != QueueStatus.WAITING && current != QueueStatus.CALLED) {
                    throw conflict("Cannot start ticket in status: " + current);
                }
                ticket.markInProgress(callerBarberId);
            }
            case "complete" -> {
                if (current != QueueStatus.CALLED && current != QueueStatus.IN_PROGRESS) {
                    throw conflict("Cannot complete ticket in status: " + current);
                }
                ticket.markCompleted(Instant.now());
            }
            case "skip" -> {
                if (current != QueueStatus.WAITING && current != QueueStatus.CALLED) {
                    throw conflict("Cannot skip ticket in status: " + current);
                }
                ticket.updateStatus(QueueStatus.SKIPPED);
            }
            case "cancel" -> {
                if (current != QueueStatus.WAITING && current != QueueStatus.CALLED && current != QueueStatus.SKIPPED) {
                    throw conflict("Cannot cancel ticket in status: " + current);
                }
                ticket.updateStatus(QueueStatus.CANCELLED);
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown queue action: " + action);
        }

        Map<UUID, String> barberNames = barberRepository
                .findByShopIdAndIsActiveTrueOrderByDisplayNameAsc(shopId)
                .stream()
                .collect(Collectors.toMap(Barber::getBarberId, Barber::getDisplayName));

        return toStaffQueueItem(ticket, barberNames);
    }

    @Transactional
    public BarberScheduleResponse.StaffBookingItem handleBookingAction(
            UUID shopId,
            UUID bookingId,
            String action
    ) {
        Booking booking = bookingRepository.findByBookingIdAndShopId(bookingId, shopId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        BookingStatus current = booking.getStatus();
        switch (action.toLowerCase()) {
            case "start" -> {
                if (current != BookingStatus.PENDING && current != BookingStatus.CONFIRMED) {
                    throw conflict("Cannot start booking in status: " + current);
                }
                booking.updateStatus(BookingStatus.IN_PROGRESS);
            }
            case "complete" -> {
                if (current != BookingStatus.IN_PROGRESS && current != BookingStatus.CONFIRMED) {
                    throw conflict("Cannot complete booking in status: " + current);
                }
                booking.updateStatus(BookingStatus.COMPLETED);
            }
            case "cancel" -> {
                if (current != BookingStatus.PENDING && current != BookingStatus.CONFIRMED) {
                    throw conflict("Cannot cancel booking in status: " + current);
                }
                booking.updateStatus(BookingStatus.CANCELLED);
            }
            case "no-show" -> {
                if (current != BookingStatus.PENDING && current != BookingStatus.CONFIRMED) {
                    throw conflict("Cannot mark no-show in status: " + current);
                }
                booking.updateStatus(BookingStatus.NO_SHOW);
                customerRepository.findById(booking.getCustomerId())
                        .ifPresent(Customer::incrementNoShowCount);
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown booking action: " + action);
        }

        Map<UUID, String> barberNames = barberRepository
                .findByShopIdAndIsActiveTrueOrderByDisplayNameAsc(shopId)
                .stream()
                .collect(Collectors.toMap(Barber::getBarberId, Barber::getDisplayName));

        return toStaffBookingItem(booking, barberNames);
    }

    private BarberScheduleResponse.StaffBookingItem toStaffBookingItem(
            Booking booking,
            Map<UUID, String> barberNames
    ) {
        Customer customer = customerRepository.findById(booking.getCustomerId()).orElse(null);
        List<UUID> serviceIds = bookingServiceItemRepository.findByBookingId(booking.getBookingId())
                .stream()
                .map(BookingServiceItem::getServiceId)
                .toList();
        List<ShopServiceItem> services = serviceItemRepository.findAllById(serviceIds);

        int totalDuration = services.stream().mapToInt(ShopServiceItem::getDurationMinutes).sum();
        BigDecimal totalPrice = services.stream()
                .map(ShopServiceItem::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new BarberScheduleResponse.StaffBookingItem(
                booking.getBookingId(),
                booking.getBookingCode(),
                booking.getStatus(),
                booking.getBarberId(),
                barberNames.getOrDefault(booking.getBarberId(), "Barber"),
                customer == null ? "Customer" : customer.getName(),
                customer == null ? null : customer.getPhoneNumber(),
                customer == null ? 0 : customer.getNoShowCount(),
                booking.getStartTime(),
                booking.getEndTime(),
                totalDuration,
                totalPrice,
                services.stream().map(ShopServiceItem::getName).toList()
        );
    }

    private BarberScheduleResponse.StaffQueueItem toStaffQueueItem(
            QueueTicket ticket,
            Map<UUID, String> barberNames
    ) {
        Customer customer = ticket.getCustomerId() == null
                ? null
                : customerRepository.findById(ticket.getCustomerId()).orElse(null);

        List<UUID> serviceIds = queueTicketServiceItemRepository.findByQueueTicketId(ticket.getQueueTicketId())
                .stream()
                .map(QueueTicketServiceItem::getServiceId)
                .toList();
        List<ShopServiceItem> services = serviceItemRepository.findAllById(serviceIds);

        int totalDuration = services.stream().mapToInt(ShopServiceItem::getDurationMinutes).sum();
        BigDecimal totalPrice = services.stream()
                .map(ShopServiceItem::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new BarberScheduleResponse.StaffQueueItem(
                ticket.getQueueTicketId(),
                ticket.formatLabel(),
                ticket.getStatus(),
                ticket.getSource(),
                ticket.getGuestName(),
                customer == null ? null : customer.getPhoneNumber(),
                ticket.getBarberId(),
                ticket.getBarberId() == null
                        ? "Any Available Barber"
                        : barberNames.getOrDefault(ticket.getBarberId(), "Barber"),
                totalDuration,
                totalPrice,
                services.stream().map(ShopServiceItem::getName).toList(),
                ticket.getJoinedAt(),
                ticket.getCalledAt()
        );
    }

    private Shop findShop(UUID shopId) {
        return shopRepository.findById(shopId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop not found"));
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}