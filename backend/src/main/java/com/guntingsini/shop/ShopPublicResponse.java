package com.guntingsini.shop;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

public record ShopPublicResponse(
        UUID shopId,
        String slug,
        String name,
        String address,
        String phone,
        String email,
        LocalTime openingTime,
        LocalTime closingTime,
        String timezone,
        List<ServiceItemResponse> services,
        List<BarberItemResponse> barbers

) {
    public record ServiceItemResponse(
            UUID serviceId,
            String name,
            String category,
            String description,
            BigDecimal price,
            int durationMinutes,
            String imageUrl
    ) {
    }

    public record BarberItemResponse(
            UUID barberId,
            String displayName,
            String photoUrl,
            String bio,
            boolean isAvailable
    ) {
    }
}
