package com.guntingsini.queue;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record JoinQueueRequest(
        @NotBlank @Size(max = 150) String guestName,
        @Size(max = 20) String phoneNumber,
        UUID barberId,
        @NotEmpty List<@NotNull UUID> serviceIds
) {
}