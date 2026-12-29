package com.guntingsini.booking;

import com.guntingsini.barber.Barber;
import com.guntingsini.barber.BarberRepository;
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
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class AvailabilityService {
    private static final int SLOT_STEP_MINUTES = 30;
    private static final DateTimeFormatter LABEL_FORMAT = DateTimeFormatter.ofPattern("HH:mm");
    private static final List<BookingStatus> ACTIVE_STATUSES = List.of(
            BookingStatus.PENDING,
            BookingStatus.CONFIRMED,
            BookingStatus.IN_PROGRESS
    );

    private final ShopRepository shopRepository;
    private final BarberRepository barberRepository;
    private final ShopServiceItemRepository serviceItemRepository;
    private final BookingRepository bookingRepository;

    public AvailabilityService(
            ShopRepository shopRepository,
            BarberRepository barberRepository,
            ShopServiceItemRepository serviceItemRepository,
            BookingRepository bookingRepository
    ) {
        this.shopRepository = shopRepository;
        this.barberRepository = barberRepository;
        this.serviceItemRepository = serviceItemRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public AvailabilityResponse getAvailability(
            String slug,
            UUID barberId,
            List<UUID> serviceIds,
            LocalDate date
    ) {
        Shop shop = shopRepository.findBySlugAndIsActiveTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Shop not found: " + slug));

        ZoneId shopZone = ZoneId.of(shop.getTimezone());
        LocalDate today = LocalDate.now(shopZone);
        if (date.isBefore(today)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date cannot be in the past");
        }

        Barber barber = barberRepository.findByBarberIdAndShopIdAndIsActiveTrue(barberId, shop.getShopId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Barber not found in this shop"));

        if (serviceIds == null || serviceIds.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Select at least one service");
        }

        // Deduplicate so passing the same serviceId twice doesn't double duration/price
        Set<UUID> uniqueServiceIds = new LinkedHashSet<>(serviceIds);
        List<ShopServiceItem> services = serviceItemRepository
                .findByShopIdAndServiceIdInAndIsActiveTrue(shop.getShopId(), uniqueServiceIds);

        if (services.size() != uniqueServiceIds.size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "One or more selected services are invalid or inactive");
        }

        int totalDuration = services.stream().mapToInt(ShopServiceItem::getDurationMinutes).sum();
        BigDecimal totalPrice = services.stream()
                .map(ShopServiceItem::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // If checking today and the barber toggled themselves unavailable, return no slots
        if (date.equals(today) && !barber.isAvailable()) {
            return new AvailabilityResponse(
                    date, shop.getTimezone(), barber.getBarberId(), barber.getDisplayName(),
                    totalDuration, totalPrice, List.of()
            );
        }

        ZonedDateTime openAt = date.atTime(shop.getOpeningTime()).atZone(shopZone);
        ZonedDateTime closeAt = date.atTime(shop.getClosingTime()).atZone(shopZone);

        List<Booking> existingBookings = bookingRepository
                .findByBarberIdAndStatusInAndStartTimeLessThanAndEndTimeGreaterThanOrderByStartTimeAsc(
                        barber.getBarberId(),
                        ACTIVE_STATUSES,
                        closeAt.toInstant(),
                        openAt.toInstant()
                );

        Instant now = Instant.now();
        List<AvailabilityResponse.TimeSlot> slots = new ArrayList<>();

        for (ZonedDateTime cursor = openAt;
             !cursor.plusMinutes(totalDuration).isAfter(closeAt);
             cursor = cursor.plusMinutes(SLOT_STEP_MINUTES)) {

            Instant slotStart = cursor.toInstant();
            Instant slotEnd = cursor.plusMinutes(totalDuration).toInstant();

            // Skip past times on today's schedule
            if (slotStart.isBefore(now)) {
                continue;
            }

            boolean overlaps = existingBookings.stream().anyMatch(b ->
                    slotStart.isBefore(b.getEndTime()) && slotEnd.isAfter(b.getStartTime())
            );

            slots.add(new AvailabilityResponse.TimeSlot(
                    slotStart,
                    slotEnd,
                    cursor.format(LABEL_FORMAT),
                    !overlaps
            ));
        }

        return new AvailabilityResponse(
                date,
                shop.getTimezone(),
                barber.getBarberId(),
                barber.getDisplayName(),
                totalDuration,
                totalPrice,
                slots
        );
    }
}