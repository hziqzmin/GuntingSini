package com.guntingsini.barber;

import com.guntingsini.queue.JoinQueueRequest;
import com.guntingsini.queue.QueueTicketResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/barber")
public class BarberWorkspaceController {
    private final BarberWorkspaceService workspaceService;

    public BarberWorkspaceController(BarberWorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    @GetMapping("/schedule/today")
    public BarberScheduleResponse getTodaySchedule(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "false") boolean onlyMine
    ) {
        return workspaceService.getTodaySchedule(extractShopId(jwt), extractBarberId(jwt), onlyMine);
    }

    @PostMapping("/queue")
    @ResponseStatus(HttpStatus.CREATED)
    public QueueTicketResponse addManualWalkIn(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody JoinQueueRequest request
    ) {
        return workspaceService.addManualWalkIn(extractShopId(jwt), request);
    }

    @PatchMapping("/queue/{ticketId}/{action}")
    public BarberScheduleResponse.StaffQueueItem handleQueueAction(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID ticketId,
            @PathVariable String action
    ) {
        return workspaceService.handleQueueAction(extractShopId(jwt), extractBarberId(jwt), ticketId, action);
    }

    @PatchMapping("/bookings/{bookingId}/{action}")
    public BarberScheduleResponse.StaffBookingItem handleBookingAction(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID bookingId,
            @PathVariable String action
    ) {
        return workspaceService.handleBookingAction(extractShopId(jwt), bookingId, action);
    }

    private UUID extractShopId(Jwt jwt) {
        String shopIdClaim = jwt.getClaimAsString("shopId");
        if (shopIdClaim == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Missing shopId claim");
        }
        return UUID.fromString(shopIdClaim);
    }

    private UUID extractBarberId(Jwt jwt) {
        String barberIdClaim = jwt.getClaimAsString("barberId");
        return barberIdClaim == null ? null : UUID.fromString(barberIdClaim);
    }
}