package com.guntingsini.booking;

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
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class PublicBookingService {
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final ShopRepository shopRepository;
    private final BarberRepository barberRepository;
    private final ShopServiceItemRepository serviceItemRepository;
    private final CustomerRepository customerRepository;
    private final BookingRepository bookingRepository;
    private final BookingServiceItemRepository bookingServiceItemRepository;

    public PublicBookingService(
            ShopRepository shopRepository,
            BarberRepository barberRepository,
            ShopServiceItemRepository serviceItemRepository,
            CustomerRepository customerRepository,
            BookingRepository bookingRepository,
            BookingServiceItemRepository bookingServiceItemRepository
    ) {
        this.shopRepository = shopRepository;
        this.barberRepository = barberRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.customerRepository = customerRepository;
        this.bookingRepository = bookingRepository;
        this.bookingServiceItemRepository = bookingServiceItemRepository;
    }

    @Transactional
    public BookingResponse createBooking(String slug, CreateBookingRequest request) {
        Shop shop = shopRepository.findBySlugAndIsActiveTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Shop not found: " + slug));

        Barber barber = barberRepository.findByBarberIdAndShopIdAndIsActiveTrue(request.barberId(), shop.getShopId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Barber not found in this shop"));

        Set<UUID> uniqueServiceIds = new LinkedHashSet<>(request.serviceIds());
        List<ShopServiceItem> services = serviceItemRepository
                .findByShopIdAndServiceIdInAndIsActiveTrue(shop.getShopId(), uniqueServiceIds);

        if (services.size() != uniqueServiceIds.size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "One or more selected services are invalid or inactive");
        }

        int totalDuration = services.stream().mapToInt(ShopServiceItem::getDurationMinutes).sum();
        Instant startTime = request.startTime();
        Instant endTime = startTime.plusSeconds(totalDuration * 60L);

        if (startTime.isBefore(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking time must be in the future");
        }

        ZoneId shopZone = ZoneId.of(shop.getTimezone());
        ZonedDateTime startLocal = startTime.atZone(shopZone);
        ZonedDateTime endLocal = endTime.atZone(shopZone);

        if (startLocal.toLocalDate().equals(LocalDate.now(shopZone)) && !barber.isAvailable()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected barber is not available today");
        }

        ZonedDateTime openAt = startLocal.toLocalDate().atTime(shop.getOpeningTime()).atZone(shopZone);
        ZonedDateTime closeAt = startLocal.toLocalDate().atTime(shop.getClosingTime()).atZone(shopZone);
        if (startLocal.isBefore(openAt) || endLocal.isAfter(closeAt)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Selected time is outside shop operating hours");
        }

        String normalizedPhone = PhoneNormalizer.normalize(request.phoneNumber());
        String cleanName = request.customerName().trim();
        String cleanEmail = (request.email() == null || request.email().isBlank()) ? null : request.email().trim();

        Customer customer = customerRepository.findByShopIdAndPhoneNumber(shop.getShopId(), normalizedPhone)
                .map(existing -> {
                    existing.updateContact(cleanName, cleanEmail);
                    return existing;
                })
                .orElseGet(() -> customerRepository.save(
                        new Customer(shop.getShopId(), normalizedPhone, cleanName, cleanEmail)
                ));

        Booking booking = new Booking(
                shop.getShopId(),
                generateBookingCode(),
                customer.getCustomerId(),
                barber.getBarberId(),
                startTime,
                endTime
        );

        try {
            booking = bookingRepository.saveAndFlush(booking);
        } catch (DataIntegrityViolationException ex) {
            if (isOverlapViolation(ex)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "That time slot was just booked. Please choose another time."
                );
            }
            throw ex;
        }

        UUID savedBookingId = booking.getBookingId();
        List<BookingServiceItem> joinRows = services.stream()
                .map(s -> new BookingServiceItem(savedBookingId, s.getServiceId()))
                .toList();
        bookingServiceItemRepository.saveAll(joinRows);

        return toResponse(booking, shop, barber, customer, services);
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingByCode(String code) {
        Booking booking = findByCodeOrThrow(code);
        return buildResponse(booking);
    }

    @Transactional
    public BookingResponse confirmBooking(String code, String phoneNumber) {
        Booking booking = findByCodeOrThrow(code);
        verifyCustomerPhone(booking, phoneNumber);

        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            return buildResponse(booking);
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Booking cannot be confirmed in status: " + booking.getStatus());
        }
        booking.markConfirmed(Instant.now());
        return buildResponse(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(String code, String phoneNumber) {
        Booking booking = findByCodeOrThrow(code);
        verifyCustomerPhone(booking, phoneNumber);

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            return buildResponse(booking);
        }
        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Booking cannot be cancelled in status: " + booking.getStatus());
        }
        booking.updateStatus(BookingStatus.CANCELLED);
        return buildResponse(booking);
    }

    private Booking findByCodeOrThrow(String code) {
        String normalized = code == null ? "" : code.trim().toUpperCase();
        return bookingRepository.findByBookingCode(normalized)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found: " + normalized));
    }

    private BookingResponse buildResponse(Booking booking) {
        Shop shop = shopRepository.findById(booking.getShopId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop not found"));
        Barber barber = barberRepository.findById(booking.getBarberId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Barber not found"));
        Customer customer = customerRepository.findById(booking.getCustomerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        List<UUID> serviceIds = bookingServiceItemRepository.findByBookingId(booking.getBookingId())
                .stream()
                .map(BookingServiceItem::getServiceId)
                .toList();
        List<ShopServiceItem> services = serviceItemRepository.findAllById(serviceIds);

        return toResponse(booking, shop, barber, customer, services);
    }

    private BookingResponse toResponse(
            Booking booking,
            Shop shop,
            Barber barber,
            Customer customer,
            List<ShopServiceItem> services
    ) {
        int totalDuration = services.stream().mapToInt(ShopServiceItem::getDurationMinutes).sum();
        BigDecimal totalPrice = services.stream()
                .map(ShopServiceItem::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<BookingResponse.BookedService> bookedServices = services.stream()
                .map(s -> new BookingResponse.BookedService(
                        s.getServiceId(), s.getName(), s.getPrice(), s.getDurationMinutes()))
                .toList();

        return new BookingResponse(
                booking.getBookingId(),
                booking.getBookingCode(),
                booking.getStatus(),
                shop.getName(),
                shop.getAddress(),
                shop.getPhone(),
                shop.getTimezone(),
                barber.getBarberId(),
                barber.getDisplayName(),
                customer.getName(),
                maskPhone(customer.getPhoneNumber()),
                customer.getEmail(),
                booking.getStartTime(),
                booking.getEndTime(),
                totalDuration,
                totalPrice,
                bookedServices,
                booking.getConfirmedAt(),
                booking.getCreatedAt()
        );
    }

    private String generateBookingCode() {
        StringBuilder sb = new StringBuilder("GS-");
        for (int i = 0; i < 6; i++) {
            sb.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
        }
        return sb.toString();
    }

    private boolean isOverlapViolation(Throwable ex) {
        Throwable cursor = ex;
        while (cursor != null) {
            if (cursor.getMessage() != null && cursor.getMessage().contains("no_overlapping_active_bookings")) {
                return true;
            }
            cursor = cursor.getCause();
        }
        return false;
    }

    private void verifyCustomerPhone(Booking booking, String rawPhone) {
        String normalizedInput = PhoneNormalizer.normalize(rawPhone);
        Customer customer = customerRepository.findById(booking.getCustomerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        if (!customer.getPhoneNumber().equals(normalizedInput)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Phone number does not match this booking");
        }
    }

    private String maskPhone(String phone) {
        if (phone == null || phone.length() < 8) {
            return "••••";
        }
        return phone.substring(0, 5) + "••••" + phone.substring(phone.length() - 4);
    }
}
