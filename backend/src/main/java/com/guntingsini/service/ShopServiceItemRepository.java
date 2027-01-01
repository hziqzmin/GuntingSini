package com.guntingsini.service;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ShopServiceItemRepository extends JpaRepository<ShopServiceItem, UUID> {
    List<ShopServiceItem> findByShopIdAndIsActiveTrueOrderByCategoryAscNameAsc(UUID shopId);
    List<ShopServiceItem> findByShopIdOrderByIsActiveDescCategoryAscNameAsc(UUID shopId);
    List<ShopServiceItem> findByShopIdAndServiceIdInAndIsActiveTrue(UUID shopId, Collection<UUID> serviceIds);
    Optional<ShopServiceItem> findByServiceIdAndShopId(UUID serviceId, UUID shopId);
}