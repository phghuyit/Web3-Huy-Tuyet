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
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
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
    public SitterScheduleResponse createSitterSchedule(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody @Valid SitterScheduleCreationRequest request
    ) {
        return sitterScheduleService.createSitterSchedule(jwt.getSubject(), request);
    }

    @PutMapping("/{scheduleId}")
    public SitterScheduleResponse updateSitterSchedule(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody @Valid SitterScheduleUpdateRequest request,
            @PathVariable String scheduleId
    ) {
        return sitterScheduleService.updateSitterSchedule(jwt.getSubject(), request, scheduleId);
    }

    @DeleteMapping("/{scheduleId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public String deleteSitterSchedule(@AuthenticationPrincipal Jwt jwt, @PathVariable String scheduleId) {
        sitterScheduleService.deleteByIdSitterSchedule(jwt.getSubject(), scheduleId);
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
