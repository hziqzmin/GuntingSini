package com.guntingsini.service;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ShopServiceItemRepository extends JpaRepository<ShopServiceItem, UUID> {
    List<ShopServiceItem> findByShopIdAndIsActiveTrueOrderByCategoryAscNameAsc(UUID shopId);
}