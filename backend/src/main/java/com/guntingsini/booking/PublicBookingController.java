package com.guntingsini.booking;

import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public")
public class PublicBookingController {
    private final AvailabilityService availabilityService;
    private final PublicBookingService publicBookingService;

    public PublicBookingController(
            AvailabilityService availabilityService,
            PublicBookingService publicBookingService
    ) {
        this.availabilityService = availabilityService;
        this.publicBookingService = publicBookingService;
    }

    @GetMapping("/shops/{slug}/availability")
    public AvailabilityResponse getAvailability(
            @PathVariable String slug,
            @RequestParam UUID barberId,
            @RequestParam List<UUID> serviceIds,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return availabilityService.getAvailability(slug, barberId, serviceIds, date);
    }

    @PostMapping("/shops/{slug}/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponse createBooking(
            @PathVariable String slug,
            @Valid @RequestBody CreateBookingRequest request
    ) {
        return publicBookingService.createBooking(slug, request);
    }

    @GetMapping("/bookings/{code}")
    public BookingResponse getBooking(@PathVariable String code) {
        return publicBookingService.getBookingByCode(code);
    }

    @PatchMapping("/bookings/{code}/confirm")
    public BookingResponse confirmBooking(
            @PathVariable String code,
            @Valid @RequestBody BookingActionRequest request
    ) {
        return publicBookingService.confirmBooking(code, request.phoneNumber());
    }

    @PatchMapping("/bookings/{code}/cancel")
    public BookingResponse cancelBooking(
            @PathVariable String code,
            @Valid @RequestBody BookingActionRequest request
    ) {
        return publicBookingService.cancelBooking(code, request.phoneNumber());
    }
}