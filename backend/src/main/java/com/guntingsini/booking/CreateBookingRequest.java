package com.guntingsini.booking;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CreateBookingRequest(
        @NotNull UUID barberId,
        @NotEmpty List<@NotNull UUID> serviceIds,
        @NotNull Instant startTime,
        @NotBlank @Size(max = 150) String customerName,
        @NotBlank @Size(max = 20) String phoneNumber,
        @Email @Size(max = 255) String email
) {
}