package com.guntingsini.barber;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BarberRepository extends JpaRepository<Barber, UUID> {
    Optional<Barber> findByUserIdAndIsActiveTrue(UUID userId);
}
