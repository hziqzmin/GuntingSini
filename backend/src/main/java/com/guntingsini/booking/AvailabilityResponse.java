package com.guntingsini.booking;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record AvailabilityResponse(
        LocalDate date,
        String timezone,
        UUID barberId,
        String barberName,
        int totalDurationMinutes,
        BigDecimal totalPrice,
        List<TimeSlot> slots
) {
    public record TimeSlot(
            Instant startTime,
            Instant endTime,
            String label,
            boolean available
    ) {
    }
}