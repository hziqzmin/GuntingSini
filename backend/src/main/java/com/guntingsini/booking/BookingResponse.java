package com.guntingsini.booking;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record BookingResponse(
        UUID bookingId,
        String bookingCode,
        BookingStatus status,
        String shopName,
        String shopAddress,
        String shopPhone,
        String timezone,
        UUID barberId,
        String barberName,
        String customerName,
        String customerPhone,
        String customerEmail,
        Instant startTime,
        Instant endTime,
        int totalDurationMinutes,
        BigDecimal totalPrice,
        List<BookedService> services,
        Instant confirmedAt,
        Instant createdAt
) {
    public record BookedService(
            UUID serviceId,
            String name,
            BigDecimal price,
            int durationMinutes
    ) {
    }
}