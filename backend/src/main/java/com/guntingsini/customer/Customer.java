package com.guntingsini.customer;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "customers")
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "customer_id")
    private UUID customerId;

    @Column(name = "shop_id", nullable = false)
    private UUID shopId;

    @Column(name = "phone_number", nullable = false, length = 20)
    private String phoneNumber;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "email", length = 255)
    private String email;

    @Column(name = "no_show_count", nullable = false)
    private int noShowCount = 0;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected Customer() {
    }

    public Customer(UUID shopId, String phoneNumber, String name, String email) {
        this.shopId = shopId;
        this.phoneNumber = phoneNumber;
        this.name = name;
        this.email = email;
        this.noShowCount = 0;
        this.createdAt = Instant.now();
    }

    public void updateContact(String name, String email) {
        if (name != null && !name.isBlank()) {
            this.name = name.trim();
        }
        if (email != null && !email.isBlank()) {
            this.email = email.trim();
        }
    }

    public void incrementNoShowCount() {
        this.noShowCount++;
    }

    public UUID getCustomerId() { return customerId; }
    public UUID getShopId() { return shopId; }
    public String getPhoneNumber() { return phoneNumber; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public int getNoShowCount() { return noShowCount; }
    public String getNotes() { return notes; }
    public Instant getCreatedAt() { return createdAt; }
}