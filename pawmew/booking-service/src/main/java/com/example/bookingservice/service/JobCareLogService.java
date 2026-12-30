package com.example.bookingservice.service;

import com.example.bookingservice.dto.request.carelog.JobCareLogCreateRequest;
import com.example.bookingservice.dto.response.JobCareLogResponse;
import com.example.bookingservice.enums.BookingStatus;
import com.example.bookingservice.exception.AppException;
import com.example.bookingservice.exception.ErrorCode;
import com.example.bookingservice.mapper.JobCareLogMapper;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.model.JobCareLog;
import com.example.bookingservice.repository.BookingRepository;
import com.example.bookingservice.repository.JobCareLogRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class JobCareLogService {

    JobCareLogRepository jobCareLogRepository;
    BookingRepository bookingRepository;
    JobCareLogMapper jobCareLogMapper;

    public List<JobCareLogResponse> getByBookingId(String bookingId, String userId, boolean isAdmin) {
        Booking booking = findBooking(bookingId);
        if (!isAdmin && !userId.equals(booking.getCustomerId()) && !userId.equals(booking.getSitterId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }
        return jobCareLogMapper.toResponseList(
                jobCareLogRepository.findAllByBooking_IdOrderByLoggedAtDesc(bookingId)
        );
    }

    @Transactional
    public JobCareLogResponse create(String bookingId, String sitterId, JobCareLogCreateRequest request) {
        Booking booking = findBooking(bookingId);
        if (!sitterId.equals(booking.getSitterId())) {
            throw new AppException(ErrorCode.BOOKING_SITTER_FORBIDDEN);
        }
        if (booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new AppException(ErrorCode.CARE_LOG_NOT_ALLOWED);
        }
        JobCareLog log = JobCareLog.builder()
                .booking(booking)
                .sitterId(sitterId)
                .petId(request.petId())
                .activityType(request.activityType())
                .description(request.description().trim())
                .mediaUrls(request.mediaUrls())
                .build();
        return jobCareLogMapper.toResponse(jobCareLogRepository.saveAndFlush(log));
    }

    @Transactional
    public void delete(String bookingId, String logId, String sitterId) {
        JobCareLog log = jobCareLogRepository.findById(logId)
                .orElseThrow(() -> new AppException(ErrorCode.CARE_LOG_NOT_FOUND));
        if (!bookingId.equals(log.getBooking().getId()) || !sitterId.equals(log.getSitterId())) {
            throw new AppException(ErrorCode.BOOKING_SITTER_FORBIDDEN);
        }
        jobCareLogRepository.delete(log);
    }

    private Booking findBooking(String bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));
    }
}
