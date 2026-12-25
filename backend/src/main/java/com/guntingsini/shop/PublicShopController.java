package com.guntingsini.shop;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public/shops")
@CrossOrigin(origins = "http://localhost:4200")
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
