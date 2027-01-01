package com.guntingsini.booking;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "booking_services")
public class BookingServiceItem {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "booking_service_id")
    private UUID bookingServiceId;

    @Column(name = "booking_id", nullable = false)
    private UUID bookingId;

    @Column(name = "service_id", nullable = false)
    private UUID serviceId;

    protected BookingServiceItem() {
    }

    public BookingServiceItem(UUID bookingId, UUID serviceId) {
        this.bookingId = bookingId;
        this.serviceId = serviceId;
    }

    public UUID getBookingServiceId() { return bookingServiceId; }
    public UUID getBookingId() { return bookingId; }
    public UUID getServiceId() { return serviceId; }
}