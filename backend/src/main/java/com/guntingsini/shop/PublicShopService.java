package com.guntingsini.shop;

import com.guntingsini.barber.BarberRepository;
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
    private final BarberRepository barberRepository;

    // Constructor Injection
    public PublicShopService(
            ShopRepository shopRepository,
            ShopServiceItemRepository shopServiceItemRepository,
            BarberRepository barberRepository
    ) {
        this.shopRepository = shopRepository;
        this.shopServiceItemRepository = shopServiceItemRepository;
        this.barberRepository = barberRepository;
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

        List<ShopPublicResponse.BarberItemResponse> barbers = barberRepository
                .findByShopIdAndIsActiveTrueOrderByDisplayNameAsc(shop.getShopId())
                .stream()
                .map(barber -> new ShopPublicResponse.BarberItemResponse(
                        barber.getBarberId(),
                        barber.getDisplayName(),
                        barber.getPhotoUrl(),
                        barber.getBio(),
                        barber.isAvailable()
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
                services,
                barbers
        );
    }
}
