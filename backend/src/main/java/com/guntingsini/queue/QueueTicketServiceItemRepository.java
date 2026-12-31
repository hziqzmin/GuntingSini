package com.guntingsini.queue;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface QueueTicketServiceItemRepository extends JpaRepository<QueueTicketServiceItem, UUID> {
    List<QueueTicketServiceItem> findByQueueTicketId(UUID queueTicketId);
}