package com.guntingsini.queue;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "queue_tickets")
public class QueueTicket {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "queue_ticket_id")
    private UUID queueTicketId;

    @Column(name = "shop_id", nullable = false)
    private UUID shopId;

    @Column(name = "queue_date", nullable = false)
    private LocalDate queueDate;

    @Column(name = "queue_number", nullable = false)
    private int queueNumber;

    @Column(name = "customer_id")
    private UUID customerId;

    @Column(name = "guest_name", nullable = false, length = 150)
    private String guestName;

    @Column(name = "barber_id")
    private UUID barberId;

    @Enumerated(EnumType.STRING)
    @Column(name = "source", nullable = false, length = 20)
    private QueueSource source;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private QueueStatus status = QueueStatus.WAITING;

    @Column(name = "joined_at", nullable = false, updatable = false)
    private Instant joinedAt = Instant.now();

    @Column(name = "called_at")
    private Instant calledAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    protected QueueTicket() {
    }

    public QueueTicket(
            UUID shopId,
            LocalDate queueDate,
            int queueNumber,
            UUID customerId,
            String guestName,
            UUID barberId,
            QueueSource source
    ) {
        this.shopId = shopId;
        this.queueDate = queueDate;
        this.queueNumber = queueNumber;
        this.customerId = customerId;
        this.guestName = guestName;
        this.barberId = barberId;
        this.source = source;
        this.status = QueueStatus.WAITING;
        this.joinedAt = Instant.now();
    }

    public String formatLabel() {
        return String.format("Q-%02d", queueNumber);
    }

    public void markCalled(UUID assignedBarberId, Instant now) {
        if (this.barberId == null && assignedBarberId != null) {
            this.barberId = assignedBarberId;
        }
        this.status = QueueStatus.CALLED;
        this.calledAt = now;
    }

    public void markInProgress(UUID assignedBarberId) {
        if (this.barberId == null && assignedBarberId != null) {
            this.barberId = assignedBarberId;
        }
        this.status = QueueStatus.IN_PROGRESS;
    }

    public void markCompleted(Instant now) {
        this.status = QueueStatus.COMPLETED;
        this.completedAt = now;
    }

    public void updateStatus(QueueStatus newStatus) {
        this.status = newStatus;
    }

    public UUID getQueueTicketId() { return queueTicketId; }
    public UUID getShopId() { return shopId; }
    public LocalDate getQueueDate() { return queueDate; }
    public int getQueueNumber() { return queueNumber; }
    public UUID getCustomerId() { return customerId; }
    public String getGuestName() { return guestName; }
    public UUID getBarberId() { return barberId; }
    public QueueSource getSource() { return source; }
    public QueueStatus getStatus() { return status; }
    public Instant getJoinedAt() { return joinedAt; }
    public Instant getCalledAt() { return calledAt; }
    public Instant getCompletedAt() { return completedAt; }
}