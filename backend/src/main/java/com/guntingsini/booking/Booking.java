package com.guntingsini.booking;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "bookings")
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "booking_id")
    private UUID bookingId;

    @Column(name = "shop_id", nullable = false)
    private UUID shopId;

    @Column(name = "booking_code", nullable = false, unique = true, length = 20)
    private String bookingCode;

    @Column(name = "customer_id", nullable = false)
    private UUID customerId;

    @Column(name = "barber_id", nullable = false)
    private UUID barberId;

    @Column(name = "start_time", nullable = false)
    private Instant startTime;

    @Column(name = "end_time", nullable = false)
    private Instant endTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private BookingStatus status = BookingStatus.PENDING;

    @Column(name = "reminder_sent_at")
    private Instant reminderSentAt;

    @Column(name = "confirmed_at")
    private Instant confirmedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Booking() {
    }

    public Booking(
            UUID shopId,
            String bookingCode,
            UUID customerId,
            UUID barberId,
            Instant startTime,
            Instant endTime
    ) {
        this.shopId = shopId;
        this.bookingCode = bookingCode;
        this.customerId = customerId;
        this.barberId = barberId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.createdAt = Instant.now();
    }

    public UUID getBookingId() { return bookingId; }
    public UUID getShopId() { return shopId; }
    public String getBookingCode() { return bookingCode; }
    public UUID getCustomerId() { return customerId; }
    public UUID getBarberId() { return barberId; }
    public Instant getStartTime() { return startTime; }
    public Instant getEndTime() { return endTime; }
    public BookingStatus getStatus() { return status; }
    public Instant getReminderSentAt() { return reminderSentAt; }
    public Instant getConfirmedAt() { return confirmedAt; }
    public Instant getCreatedAt() { return createdAt; }

    public void updateStatus(BookingStatus newStatus) {
        this.status = newStatus;
    }

    public void markConfirmed(Instant now) {
        this.status = BookingStatus.CONFIRMED;
        this.confirmedAt = now;
    }

    public void markReminderSent(Instant now) {
        this.reminderSentAt = now;
    }
}
