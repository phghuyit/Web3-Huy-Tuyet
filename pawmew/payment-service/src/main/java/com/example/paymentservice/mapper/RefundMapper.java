package com.example.paymentservice.mapper;

import com.example.paymentservice.dto.response.RefundResponse;
import com.example.paymentservice.entity.Refunds;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface RefundMapper {

    @Mapping(source = "paymentTransaction.id", target = "paymentTransactionId")
    @Mapping(source = "paymentTransaction.bookingCode", target = "bookingCode")
    RefundResponse toResponse(Refunds entity);

    List<RefundResponse> toResponseList(List<Refunds> entities);
}
