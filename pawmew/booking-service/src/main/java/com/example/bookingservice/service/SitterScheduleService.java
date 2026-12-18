package com.example.bookingservice.service;

import com.example.bookingservice.dto.request.schedule.SitterScheduleCreationRequest;
import com.example.bookingservice.dto.request.schedule.SitterScheduleUpdateRequest;
import com.example.bookingservice.dto.response.SitterScheduleResponse;
import com.example.bookingservice.mapper.SitterScheduleMapper;
import com.example.bookingservice.model.SitterSchedule;
import com.example.bookingservice.repository.SitterScheduleRepository;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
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

    // TODO: Viết logic kiểm tra chồng chéo khung giờ (Time Overlap: startA < endB && startB < endA)

    // TODO: Viết logic truy vấn lịch rảnh theo khoảng ngày/giờ trong tuần hoặc tháng

    // TODO: Viết logic chống đặt trùng lịch cùng lúc (Concurrency) với @Transactional,
    //       @Version trên SitterSchedule hoặc @Lock(LockModeType.PESSIMISTIC_WRITE) ở Repository
    @Transactional
    public SitterScheduleResponse createSitterSchedule(@NotNull @Valid SitterScheduleCreationRequest request) {
        if (!sitterScheduleRepository.existsBySitterIdAndWorkDate(request.sitterId(), request.workDate())) {
            if (request.visitCapacity() + request.boardingCapacity() <= 0) {
                throw new IllegalArgumentException("Trường nhập khả năng nhận dịch vụ không hợp lệ.");
            }
            SitterSchedule sitterSchedule = sitterScheduleMapper.toSitterSchedule(request);
            return sitterScheduleMapper.toSitterScheduleResponse(sitterScheduleRepository.save(sitterSchedule));
        } else {
            throw new RuntimeException("Lịch rảnh đã tồn tại.");
        }
    }

    @Transactional
    public SitterScheduleResponse updateSitterSchedule(
            @NotNull @Valid SitterScheduleUpdateRequest request,
            String scheduleId
    ) {
        SitterSchedule sitterSchedule = sitterScheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy lịch rảnh: " + scheduleId + ". Vui lòng kiểm tra lại."
                ));
        int newVisit = request.visitCapacity() != null
                ? request.visitCapacity()
                : sitterSchedule.getVisitCapacity();
        int newBoarding = request.boardingCapacity() != null
                ? request.boardingCapacity()
                : sitterSchedule.getBoardingCapacity();

        if (newVisit < sitterSchedule.getVisitBooked()
                || newBoarding < sitterSchedule.getBoardingBooked()
                || (newVisit + newBoarding) <= 0) {
            throw new IllegalArgumentException("Trường cập nhật khả năng nhận dịch vụ không hợp lệ.");
        }
        sitterScheduleMapper.updateSitterSchedule(sitterSchedule, request);
        return sitterScheduleMapper.toSitterScheduleResponse(sitterScheduleRepository.save(sitterSchedule));
    }

    @Transactional
    public void deleteByIdSitterSchedule(String scheduleId) {
        SitterSchedule sitterSchedule = sitterScheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy lịch rảnh cần xóa."));
        if (sitterSchedule.getBoardingBooked() > 0 || sitterSchedule.getVisitBooked() > 0) {
            throw new RuntimeException("Không thể xóa lịch rảnh đã có khách đặt.");
        }
        sitterScheduleRepository.delete(sitterSchedule);
    }

    public List<SitterScheduleResponse> getSitterScheduleD2D(String sitterId, LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw new IllegalArgumentException("Ngày bắt đầu tìm kiếm không được sau ngày kết thúc.");
        }
        return sitterScheduleMapper.toListSitterScheduleResponse(
                sitterScheduleRepository.findBySitterIdAndWorkDateBetweenOrderByWorkDateAsc(sitterId, from, to)
        );
    }
}
