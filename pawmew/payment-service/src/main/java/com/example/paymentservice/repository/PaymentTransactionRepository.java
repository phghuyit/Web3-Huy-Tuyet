package com.example.paymentservice.repository;

import com.example.paymentservice.entity.PaymentTransactions;
import com.example.paymentservice.enums.PaymentStatus;
import com.example.paymentservice.enums.PayoutStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransactions, String> {

    Optional<PaymentTransactions> findByVnpTxnRef(String vnpTxnRef);

    @Query("select p.bookingId from PaymentTransactions p where p.vnpTxnRef = :txnRef")
    Optional<String> findBookingIdByVnpTxnRef(@Param("txnRef") String txnRef);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from PaymentTransactions p where p.bookingId = :bookingId order by p.id")
    List<PaymentTransactions> lockByBookingId(@Param("bookingId") String bookingId);

    boolean existsByBookingIdAndStatus(String bookingId, PaymentStatus status);

    List<PaymentTransactions> findByPayerIdOrderByCreatedAtDesc(String payerId);

    List<PaymentTransactions> findBySitterIdOrderByCreatedAtDesc(String sitterId);

    List<PaymentTransactions> findByBookingIdOrderByCreatedAtDesc(String bookingId);

    List<PaymentTransactions> findAllByOrderByCreatedAtDesc();

    List<PaymentTransactions> findByStatusOrderByCreatedAtDesc(PaymentStatus status);

    List<PaymentTransactions> findByPayoutStatusOrderByCreatedAtDesc(PayoutStatus payoutStatus);

    List<PaymentTransactions> findByPayoutStatusInOrderByCreatedAtDesc(Collection<PayoutStatus> statuses);
}
