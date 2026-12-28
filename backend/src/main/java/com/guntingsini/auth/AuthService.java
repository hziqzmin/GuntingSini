package com.guntingsini.auth;

import com.guntingsini.barber.Barber;
import com.guntingsini.barber.BarberRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final BarberRepository barberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            BarberRepository barberRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.barberRepository = barberRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCaseAndIsActiveTrue(request.email().trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        UUID barberId = barberRepository.findByUserIdAndIsActiveTrue(user.getUserId())
                .map(Barber::getBarberId)
                .orElse(null);

        String token = jwtService.generateToken(user, barberId);

        return new LoginResponse(
                token,
                jwtService.getExpirationSeconds(),
                new LoginResponse.UserSummary(
                        user.getUserId(),
                        user.getShopId(),
                        barberId,
                        user.getFullName(),
                        user.getEmail(),
                        user.getRole().name()
                )
        );
    }
}
