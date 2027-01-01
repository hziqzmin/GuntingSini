package com.guntingsini.queue;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public")
public class PublicQueueController {
    private final PublicQueueService publicQueueService;

    public PublicQueueController(PublicQueueService publicQueueService) {
        this.publicQueueService = publicQueueService;
    }

    @GetMapping("/shops/{slug}/queue")
    public QueueSummaryResponse getQueueSummary(@PathVariable String slug) {
        return publicQueueService.getQueueSummary(slug);
    }

    @PostMapping("/shops/{slug}/queue")
    @ResponseStatus(HttpStatus.CREATED)
    public QueueTicketResponse joinQueue(
            @PathVariable String slug,
            @Valid @RequestBody JoinQueueRequest request
    ) {
        return publicQueueService.joinQueue(slug, request);
    }

    @GetMapping("/queue/{ticketId}")
    public QueueTicketResponse getTicketStatus(@PathVariable UUID ticketId) {
        return publicQueueService.getTicketStatus(ticketId);
    }
}