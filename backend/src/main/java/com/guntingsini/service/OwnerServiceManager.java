// Named Manager instead of ServiceService
package com.guntingsini.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class OwnerServiceManager {
    private final ShopServiceItemRepository repository;

    public OwnerServiceManager(ShopServiceItemRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<ServiceResponse> listAll(UUID shopId) {
        return repository.findByShopIdOrderByIsActiveDescCategoryAscNameAsc(shopId)
                .stream()
                .map(ServiceResponse::fromEntity)
                .toList();
    }

    @Transactional
    public ServiceResponse create(UUID shopId, ServiceRequest request) {
        ShopServiceItem item = new ShopServiceItem(
                shopId,
                request.name().trim(),
                request.category().trim().toUpperCase(),
                cleanNullable(request.description()),
                request.price(),
                request.durationMinutes(),
                cleanNullable(request.imageUrl())
        );
        return ServiceResponse.fromEntity(repository.save(item));
    }

    @Transactional
    public ServiceResponse update(UUID shopId, UUID serviceId, ServiceRequest request) {
        ShopServiceItem item = findOwnedService(shopId, serviceId);
        item.updateDetails(
                request.name().trim(),
                request.category().trim().toUpperCase(),
                cleanNullable(request.description()),
                request.price(),
                request.durationMinutes(),
                cleanNullable(request.imageUrl())
        );
        return ServiceResponse.fromEntity(item);
    }

    @Transactional
    public ServiceResponse updateStatus(UUID shopId, UUID serviceId, boolean active) {
        ShopServiceItem item = findOwnedService(shopId, serviceId);
        item.changeActive(active);
        return ServiceResponse.fromEntity(item);
    }

    private ShopServiceItem findOwnedService(UUID shopId, UUID serviceId) {
        return repository.findByServiceIdAndShopId(serviceId, shopId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Service not found"));
    }

    private String cleanNullable(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
