package com.example.paymentservice.service;

import com.example.paymentservice.dto.request.RefundCompleteRequest;
import com.example.paymentservice.dto.request.RefundFailRequest;
import com.example.paymentservice.dto.request.RefundReopenRequest;
import com.example.paymentservice.dto.response.RefundResponse;
import com.example.paymentservice.entity.Refunds;
import com.example.paymentservice.enums.RefundMethod;
import com.example.paymentservice.enums.RefundStatus;
import com.example.paymentservice.exception.AppException;
import com.example.paymentservice.exception.ErrorCode;
import com.example.paymentservice.mapper.RefundMapper;
import com.example.paymentservice.repository.RefundRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RefundService {

    RefundRepository refundRepository;
    RefundMapper refundMapper;

    public List<RefundResponse> getAllForAdmin(RefundStatus status) {
        List<Refunds> list = status != null
                ? refundRepository.findByStatusOrderByRequestedAtDesc(status)
                : refundRepository.findAllByOrderByRequestedAtDesc();
        return refundMapper.toResponseList(list);
    }

    @Transactional
    public RefundResponse completeRefund(String refundId, String adminId, RefundCompleteRequest request) {
        Refunds refund = findRefund(refundId);
        if (refund.getStatus() != RefundStatus.PENDING) {
            throw new AppException(ErrorCode.REFUND_STATUS_INVALID);
        }
        refund.setStatus(RefundStatus.COMPLETED);
        refund.setMethod(request.method() != null ? request.method() : RefundMethod.BANK_TRANSFER);
        refund.setTransferRef(request.transferRef().trim());
        refund.setFailureReason(null);
        refund.setProcessedByAdminId(adminId);
        refund.setCompletedAt(Instant.now());
        return refundMapper.toResponse(refundRepository.saveAndFlush(refund));
    }

    @Transactional
    public RefundResponse failRefund(String refundId, String adminId, RefundFailRequest request) {
        Refunds refund = findRefund(refundId);
        if (refund.getStatus() != RefundStatus.PENDING) {
            throw new AppException(ErrorCode.REFUND_STATUS_INVALID);
        }
        refund.setStatus(RefundStatus.FAILED);
        refund.setFailureReason(request.failureReason().trim());
        refund.setProcessedByAdminId(adminId);
        return refundMapper.toResponse(refundRepository.saveAndFlush(refund));
    }

    @Transactional
    public RefundResponse reopenRefund(String refundId, RefundReopenRequest request) {
        Refunds refund = findRefund(refundId);
        // PENDING: phiếu chưa có tài khoản nhận tiền (ví dụ bảo mẫu hủy đơn), admin hỏi khách rồi nhập vào
        if (refund.getStatus() == RefundStatus.COMPLETED) {
            throw new AppException(ErrorCode.REFUND_STATUS_INVALID);
        }
        refund.setStatus(RefundStatus.PENDING);
        refund.setRefundBankInfo(request.refundBankInfo().trim());
        refund.setFailureReason(null);
        return refundMapper.toResponse(refundRepository.saveAndFlush(refund));
    }

    private Refunds findRefund(String refundId) {
        return refundRepository.findById(refundId)
                .orElseThrow(() -> new AppException(ErrorCode.REFUND_NOT_FOUND));
    }
}
