package com.guntingsini.queue;

import java.time.LocalDate;
import java.util.List;

public record QueueSummaryResponse(
        String shopName,
        LocalDate queueDate,
        int waitingCount,
        int estimatedWaitMinutes,
        List<String> nowServing,
        List<PublicQueueEntry> waitingTickets
) {
    public record PublicQueueEntry(
            String ticketLabel,
            QueueStatus status,
            String preferredBarberName
    ) {
    }
}