package com.example.paymentservice.repository;

import com.example.paymentservice.entity.Refunds;
import com.example.paymentservice.enums.RefundStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RefundRepository extends JpaRepository<Refunds, String> {

    boolean existsByPaymentTransaction_Id(String paymentTransactionId);

    Optional<Refunds> findByPaymentTransaction_Id(String paymentTransactionId);

    List<Refunds> findAllByOrderByRequestedAtDesc();

    List<Refunds> findByStatusOrderByRequestedAtDesc(RefundStatus status);
}
