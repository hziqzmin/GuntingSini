package com.guntingsini.queue;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record QueueTicketResponse(
        UUID queueTicketId,
        String ticketLabel,
        int queueNumber,
        LocalDate queueDate,
        QueueStatus status,
        QueueSource source,
        String guestName,
        UUID barberId,
        String barberName,
        long aheadCount,
        int estimatedWaitMinutes,
        int totalDurationMinutes,
        BigDecimal totalPrice,
        List<QueueServiceItem> services,
        Instant joinedAt,
        Instant calledAt
) {
    public record QueueServiceItem(
            UUID serviceId,
            String name,
            BigDecimal price,
            int durationMinutes
    ) {
    }
}