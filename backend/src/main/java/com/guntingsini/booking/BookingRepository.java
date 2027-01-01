package com.guntingsini.booking;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface BookingRepository extends JpaRepository<Booking, UUID> {

    // Finds active bookings that overlap with [windowStart, windowEnd)
    List<Booking> findByBarberIdAndStatusInAndStartTimeLessThanAndEndTimeGreaterThanOrderByStartTimeAsc(
            UUID barberId,
            Collection<BookingStatus> statuses,
            Instant windowEnd,
            Instant windowStart
    );
    Optional<Booking> findByBookingCode(String bookingCode);
    List<Booking> findByShopIdAndStartTimeGreaterThanEqualAndStartTimeLessThanOrderByStartTimeAsc(
            UUID shopId,
            Instant dayStart,
            Instant dayEnd
    );
    Optional<Booking> findByBookingIdAndShopId(UUID bookingId, UUID shopId);
}