package com.guntingsini.service;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/owner/services")
public class OwnerServiceController {
    private final OwnerServiceManager serviceManager;

    public OwnerServiceController(OwnerServiceManager serviceManager) {
        this.serviceManager = serviceManager;
    }

    @GetMapping
    public List<ServiceResponse> listAll(@AuthenticationPrincipal Jwt jwt) {
        return serviceManager.listAll(extractShopId(jwt));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ServiceResponse create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ServiceRequest request
    ) {
        return serviceManager.create(extractShopId(jwt), request);
    }

    @PutMapping("/{serviceId}")
    public ServiceResponse update(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID serviceId,
            @Valid @RequestBody ServiceRequest request
    ) {
        return serviceManager.update(extractShopId(jwt), serviceId, request);
    }

    @PatchMapping("/{serviceId}/status")
    public ServiceResponse updateStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID serviceId,
            @Valid @RequestBody StatusUpdateRequest request
    ) {
        return serviceManager.updateStatus(extractShopId(jwt), serviceId, request.active());
    }

    public record StatusUpdateRequest(@NotNull boolean active) {
    }

    private UUID extractShopId(Jwt jwt) {
        String shopIdClaim = jwt.getClaimAsString("shopId");
        if (shopIdClaim == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing shopId claim");
        }
        return UUID.fromString(shopIdClaim);
    }
}
