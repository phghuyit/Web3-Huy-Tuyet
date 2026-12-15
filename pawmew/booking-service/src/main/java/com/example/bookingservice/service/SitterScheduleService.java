package com.example.bookingservice.service;

import com.example.bookingservice.dto.request.schedule.SitterScheduleCreationRequest;
import com.example.bookingservice.dto.response.SitterScheduleResponse;
import com.example.bookingservice.mapper.SitterScheduleMapper;
import com.example.bookingservice.model.SitterSchedule;
import com.example.bookingservice.repository.SitterScheduleRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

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
//    public SitterScheduleResponse createSitterSchedule(SitterScheduleCreationRequest request){
//        SitterSchedule sitterSchedule= sitterScheduleMapper.toSitterSchedule(request);
//    }
}
