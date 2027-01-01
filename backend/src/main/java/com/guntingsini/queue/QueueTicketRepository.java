package com.guntingsini.queue;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface QueueTicketRepository extends JpaRepository<QueueTicket, UUID> {

    @Query("SELECT COALESCE(MAX(q.queueNumber), 0) FROM QueueTicket q WHERE q.shopId = :shopId AND q.queueDate = :queueDate")
    int findMaxQueueNumber(@Param("shopId") UUID shopId, @Param("queueDate") LocalDate queueDate);

    List<QueueTicket> findByShopIdAndQueueDateAndStatusInOrderByQueueNumberAsc(
            UUID shopId,
            LocalDate queueDate,
            Collection<QueueStatus> statuses
    );

    List<QueueTicket> findByShopIdAndQueueDateOrderByQueueNumberAsc(UUID shopId, LocalDate queueDate);

    Optional<QueueTicket> findByQueueTicketIdAndShopId(UUID queueTicketId, UUID shopId);

    long countByShopIdAndQueueDateAndStatusAndQueueNumberLessThan(
            UUID shopId,
            LocalDate queueDate,
            QueueStatus status,
            int queueNumber
    );
}