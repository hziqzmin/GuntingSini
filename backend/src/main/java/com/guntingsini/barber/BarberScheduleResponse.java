package com.guntingsini.barber;

import com.guntingsini.booking.BookingStatus;
import com.guntingsini.queue.QueueSource;
import com.guntingsini.queue.QueueStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record BarberScheduleResponse(
        LocalDate date,
        String timezone,
        List<StaffBookingItem> bookings,
        List<StaffQueueItem> queue
) {
    public record StaffBookingItem(
            UUID bookingId,
            String bookingCode,
            BookingStatus status,
            UUID barberId,
            String barberName,
            String customerName,
            String customerPhone,
            int customerNoShowCount,
            Instant startTime,
            Instant endTime,
            int totalDurationMinutes,
            BigDecimal totalPrice,
            List<String> serviceNames
    ) {
    }

    public record StaffQueueItem(
            UUID queueTicketId,
            String ticketLabel,
            QueueStatus status,
            QueueSource source,
            String guestName,
            String customerPhone,
            UUID barberId,
            String barberName,
            int totalDurationMinutes,
            BigDecimal totalPrice,
            List<String> serviceNames,
            Instant joinedAt,
            Instant calledAt
    ) {
    }
}