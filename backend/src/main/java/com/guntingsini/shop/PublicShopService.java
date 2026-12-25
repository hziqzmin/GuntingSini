package com.guntingsini.shop;

import com.guntingsini.service.ShopServiceItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PublicShopService {
    private final ShopRepository shopRepository;
    private final ShopServiceItemRepository shopServiceItemRepository;

    // Constructor Injection
    public PublicShopService(ShopRepository shopRepository, ShopServiceItemRepository shopServiceItemRepository) {
        this.shopRepository = shopRepository;
        this.shopServiceItemRepository = shopServiceItemRepository;
    }

    @Transactional(readOnly = true)
    public ShopPublicResponse getPublicShop(String slug) {
        Shop shop = shopRepository.findBySlugAndIsActiveTrue(slug)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Shop not found: " + slug));

        List<ShopPublicResponse.ServiceItemResponse> services = shopServiceItemRepository
                .findByShopIdAndIsActiveTrueOrderByCategoryAscNameAsc(shop.getShopId())
                .stream()
                .map(item -> new ShopPublicResponse.ServiceItemResponse(
                        item.getServiceId(),
                        item.getName(),
                        item.getCategory(),
                        item.getDescription(),
                        item.getPrice(),
                        item.getDurationMinutes(),
                        item.getImageUrl()
                ))
                .toList();

        return new ShopPublicResponse(
                shop.getShopId(),
                shop.getSlug(),
                shop.getName(),
                shop.getAddress(),
                shop.getPhone(),
                shop.getEmail(),
                shop.getOpeningTime(),
                shop.getClosingTime(),
                shop.getTimezone(),
                services
        );
    }
}
