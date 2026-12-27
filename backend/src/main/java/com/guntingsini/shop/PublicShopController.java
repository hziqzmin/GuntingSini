package com.guntingsini.shop;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/public/shops")
public class PublicShopController {
    private final PublicShopService publicShopService;

    public PublicShopController(PublicShopService publicShopService) {
        this.publicShopService = publicShopService;
    }

    @GetMapping("/{slug}")
    public ShopPublicResponse getShopBySlug(@PathVariable String slug) {
        return publicShopService.getPublicShop(slug);
    }
}
