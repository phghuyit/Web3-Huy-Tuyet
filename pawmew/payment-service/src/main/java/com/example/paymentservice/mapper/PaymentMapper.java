package com.example.paymentservice.mapper;

import com.example.paymentservice.dto.response.PaymentTransactionResponse;
import com.example.paymentservice.entity.PaymentTransactions;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface PaymentMapper {

    @Mapping(target = "paymentUrl", ignore = true)
    PaymentTransactionResponse toResponse(PaymentTransactions entity);

    List<PaymentTransactionResponse> toResponseList(List<PaymentTransactions> entities);
}
