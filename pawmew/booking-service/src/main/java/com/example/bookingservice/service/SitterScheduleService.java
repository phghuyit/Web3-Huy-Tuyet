package com.example.bookingservice.service;

import com.example.bookingservice.mapper.SitterScheduleMapper;
import com.example.bookingservice.repository.SitterScheduleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SitterScheduleService {

    private final SitterScheduleRepository sitterScheduleRepository;
    private final SitterScheduleMapper sitterScheduleMapper;

    // TODO: Viết logic kiểm tra chồng chéo khung giờ (Time Overlap: startA < endB && startB < endA)

    // TODO: Viết logic truy vấn lịch rảnh theo khoảng ngày/giờ trong tuần hoặc tháng

    // TODO: Viết logic chống đặt trùng lịch cùng lúc (Concurrency) với @Transactional,
    //       @Version trên SitterSchedule hoặc @Lock(LockModeType.PESSIMISTIC_WRITE) ở Repository
}
