package com.example.bookingservice.service;

import com.example.bookingservice.dto.request.schedule.SitterScheduleCreationRequest;
import com.example.bookingservice.dto.request.schedule.SitterScheduleUpdateRequest;
import com.example.bookingservice.dto.response.SitterScheduleResponse;
import com.example.bookingservice.exception.AppException;
import com.example.bookingservice.exception.ErrorCode;
import com.example.bookingservice.mapper.SitterScheduleMapper;
import com.example.bookingservice.model.SitterSchedule;
import com.example.bookingservice.repository.SitterScheduleRepository;
import jakarta.transaction.Transactional;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SitterScheduleService {

    SitterScheduleRepository sitterScheduleRepository;
    SitterScheduleMapper sitterScheduleMapper;

    @Transactional
    public SitterScheduleResponse createSitterSchedule(String sitterId, SitterScheduleCreationRequest request) {
        if (!sitterScheduleRepository.existsBySitterIdAndWorkDate(sitterId, request.workDate())) {
            if (request.visitCapacity() + request.boardingCapacity() <= 0) {
                throw new AppException(ErrorCode.SCHEDULE_CAPACITY_INVALID);
            }
            SitterSchedule sitterSchedule = sitterScheduleMapper.toSitterSchedule(sitterId, request);
            return sitterScheduleMapper.toSitterScheduleResponse(sitterScheduleRepository.save(sitterSchedule));
        } else {
            throw new AppException(ErrorCode.SCHEDULE_EXISTED);
        }
    }

    @Transactional
    public SitterScheduleResponse updateSitterSchedule(
            String sitterId,
            SitterScheduleUpdateRequest request,
            String scheduleId
    ) {
        SitterSchedule sitterSchedule = findOwnedSchedule(sitterId, scheduleId);
        int newVisit = request.visitCapacity() != null
                ? request.visitCapacity()
                : sitterSchedule.getVisitCapacity();
        int newBoarding = request.boardingCapacity() != null
                ? request.boardingCapacity()
                : sitterSchedule.getBoardingCapacity();

        if (newVisit < sitterSchedule.getVisitBooked()
                || newBoarding < sitterSchedule.getBoardingBooked()
                || (newVisit + newBoarding) <= 0) {
            throw new AppException(ErrorCode.SCHEDULE_CAPACITY_INVALID);
        }
        sitterScheduleMapper.updateSitterSchedule(sitterSchedule, request);
        return sitterScheduleMapper.toSitterScheduleResponse(sitterScheduleRepository.save(sitterSchedule));
    }

    @Transactional
    public void deleteByIdSitterSchedule(String sitterId, String scheduleId) {
        SitterSchedule sitterSchedule = findOwnedSchedule(sitterId, scheduleId);
        if (sitterSchedule.getBoardingBooked() > 0 || sitterSchedule.getVisitBooked() > 0) {
            throw new AppException(ErrorCode.SCHEDULE_HAS_BOOKINGS);
        }
        sitterScheduleRepository.delete(sitterSchedule);
    }

    // Lịch của người khác thì coi như không có
    private SitterSchedule findOwnedSchedule(String sitterId, String scheduleId) {
        return sitterScheduleRepository.findById(scheduleId)
                .filter(schedule -> sitterId.equals(schedule.getSitterId()))
                .orElseThrow(() -> new AppException(ErrorCode.SCHEDULE_NOT_FOUND));
    }

    public List<SitterScheduleResponse> getSitterScheduleD2D(String sitterId, LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw new AppException(ErrorCode.SCHEDULE_DATE_RANGE_INVALID);
        }
        return sitterScheduleMapper.toListSitterScheduleResponse(
                sitterScheduleRepository.findBySitterIdAndWorkDateBetweenOrderByWorkDateAsc(sitterId, from, to)
        );
    }
}
