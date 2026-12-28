package com.guntingsini.service;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ShopServiceItemRepository extends JpaRepository<ShopServiceItem, UUID> {
    List<ShopServiceItem> findByShopIdAndIsActiveTrueOrderByCategoryAscNameAsc(UUID shopId);
    List<ShopServiceItem> findByShopIdOrderByIsActiveDescCategoryAscNameAsc(UUID shopId);
    Optional<ShopServiceItem> findByServiceIdAndShopId(UUID serviceId, UUID shopId);
}