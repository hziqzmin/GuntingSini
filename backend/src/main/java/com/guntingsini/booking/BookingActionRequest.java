package com.guntingsini.booking;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BookingActionRequest(
        @NotBlank @Size(max = 20) String phoneNumber
) {
}
