package com.example.bookingservice.dto.request.schedule;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record SitterScheduleCreationRequest(
        @NotBlank(message = "sitterId khong duoc de trong")
        String sitterId,

        @NotNull(message = "Ngay lam viec khong duoc de trong")
        @FutureOrPresent(message = "Ngay lam viec phai tu hom nay tro di")
        LocalDate workDate,

        @NotNull(message = "Suc chua boarding khong duoc de trong")
        @Min(value = 0, message = "Suc chua boarding phai >= 0")
        Integer boardingCapacity,

        @NotNull(message = "Suc chua visit khong duoc de trong")
        @Min(value = 0, message = "Suc chua visit phai >= 0")
        Integer visitCapacity,

        Boolean isAvailable
) {
    @AssertTrue(message = "Tong suc chua (boardingCapacity + visitCapacity) phai lon hon 0")
    public boolean isTotalCapacityValid() {
        return boardingCapacity != null && visitCapacity != null && (boardingCapacity + visitCapacity) > 0;
    }
}
