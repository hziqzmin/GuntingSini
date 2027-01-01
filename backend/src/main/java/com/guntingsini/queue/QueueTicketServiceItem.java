package com.guntingsini.queue;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "queue_ticket_services")
public class QueueTicketServiceItem {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "queue_ticket_service_id")
    private UUID queueTicketServiceId;

    @Column(name = "queue_ticket_id", nullable = false)
    private UUID queueTicketId;

    @Column(name = "service_id", nullable = false)
    private UUID serviceId;

    protected QueueTicketServiceItem() {
    }

    public QueueTicketServiceItem(UUID queueTicketId, UUID serviceId) {
        this.queueTicketId = queueTicketId;
        this.serviceId = serviceId;
    }

    public UUID getQueueTicketServiceId() { return queueTicketServiceId; }
    public UUID getQueueTicketId() { return queueTicketId; }
    public UUID getServiceId() { return serviceId; }
}