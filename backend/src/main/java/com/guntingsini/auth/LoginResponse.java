package com.guntingsini.auth;

import java.util.UUID;

public record LoginResponse(
        String accessToken,
        long expiresInSeconds,
        UserSummary user
) {
    public record UserSummary(
            UUID userId,
            UUID shopId,
            UUID barberId,
            String fullName,
            String email,
            String role
    ) {
    }
}
