package com.guntingsini.auth;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public LoginResponse.UserSummary me(@AuthenticationPrincipal Jwt jwt) {
        String subject = jwt.getSubject();
        String shopIdClaim = jwt.getClaimAsString("shopId");
        if (subject == null || shopIdClaim == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid token claims");
        }

        String barberIdClaim = jwt.getClaimAsString("barberId");
        return new LoginResponse.UserSummary(
                UUID.fromString(subject),
                UUID.fromString(shopIdClaim),
                barberIdClaim != null ? UUID.fromString(barberIdClaim) : null,
                jwt.getClaimAsString("fullName"),
                jwt.getClaimAsString("email"),
                jwt.getClaimAsString("role")
        );
    }
}
