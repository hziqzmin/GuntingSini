package com.guntingsini.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ServiceResponse(
        UUID serviceId,
        String name,
        String category,
        String description,
        BigDecimal price,
        int durationMinutes,
        String imageUrl,
        boolean isActive,
        Instant createdAt
) {
    public static ServiceResponse fromEntity(ShopServiceItem item) {
        return new ServiceResponse(
                item.getServiceId(),
                item.getName(),
                item.getCategory(),
                item.getDescription(),
                item.getPrice(),
                item.getDurationMinutes(),
                item.getImageUrl(),
                item.isActive(),
                item.getCreatedAt()
        );
    }
}
