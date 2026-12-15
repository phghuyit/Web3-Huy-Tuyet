package com.example.bookingservice.dto.request.schedule;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record SitterScheduleCreationRequest(
        @NotBlank(message = "sitterId không được để trống")
        String sitterId,

        @NotNull(message = "Ngày làm việc không được để trống")
        @FutureOrPresent(message = "Ngày làm việc phải từ hôm nay trở đi")
        LocalDate workDate,

        @NotNull(message = "Sức chứa boarding không được để trống")
        @Min(value = 0, message = "Sức chứa boarding phải >= 0")
        Integer boardingCapacity,

        @NotNull(message = "Sức chứa visit không được để trống")
        @Min(value = 0, message = "Sức chứa visit phải >= 0")
        Integer visitCapacity,

        Boolean isAvailable
) {
    @AssertTrue(message = "Tổng sức chứa (boardingCapacity + visitCapacity) phải lớn hơn 0")
    public boolean isTotalCapacityValid() {
        return boardingCapacity != null && visitCapacity != null && (boardingCapacity + visitCapacity) > 0;
    }
}
