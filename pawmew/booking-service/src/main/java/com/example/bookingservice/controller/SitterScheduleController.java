package com.example.bookingservice.controller;

import com.example.bookingservice.dto.request.schedule.SitterScheduleCreationRequest;
import com.example.bookingservice.dto.request.schedule.SitterScheduleUpdateRequest;
import com.example.bookingservice.dto.response.SitterScheduleResponse;
import com.example.bookingservice.service.SitterScheduleService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/schedule")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SitterScheduleController {

    SitterScheduleService sitterScheduleService;

    @PostMapping
    public SitterScheduleResponse createSitterSchedule(@RequestBody @Valid SitterScheduleCreationRequest request) {
        return sitterScheduleService.createSitterSchedule(request);
    }

    @PutMapping("/{scheduleId}")
    public SitterScheduleResponse updateSitterSchedule(
            @RequestBody @Valid SitterScheduleUpdateRequest request,
            @PathVariable String scheduleId
    ) {
        return sitterScheduleService.updateSitterSchedule(request, scheduleId);
    }

    @DeleteMapping("/{scheduleId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public String deleteSitterSchedule(@PathVariable String scheduleId) {
        sitterScheduleService.deleteByIdSitterSchedule(scheduleId);
        return "Xóa lịch rảnh thành công!";
    }

    @GetMapping("/{sitterId}")
    public List<SitterScheduleResponse> getSitterScheduleD2D(
            @RequestParam LocalDate from,
            @RequestParam LocalDate to,
            @PathVariable String sitterId
    ) {
        return sitterScheduleService.getSitterScheduleD2D(sitterId, from, to);
    }
}
