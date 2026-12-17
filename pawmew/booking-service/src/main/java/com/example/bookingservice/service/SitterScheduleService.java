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
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.ResponseStatus;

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
    public SitterScheduleResponse createSitterSchedule(@NotNull @Valid SitterScheduleCreationRequest request){
        if(!sitterScheduleRepository.existsBySitterIdAndWorkDate(request.sitterId(),request.workDate())){
            if(request.visitCapacity()+request.boardingCapacity()<=0)
                throw new IllegalArgumentException("Truong nhap kha nang nhan dich vu khong hop le.");
            SitterSchedule sitterSchedule= sitterScheduleMapper.toSitterSchedule(request);
            return sitterScheduleMapper.toSitterScheduleResponse(sitterScheduleRepository.save(sitterSchedule));
        }else throw new RuntimeException("Lich ranh da ton tai");
    }
    @Transactional
    public SitterScheduleResponse updateSitterSchedule(@NotNull @Valid SitterScheduleUpdateRequest request, String scheduleId){
        SitterSchedule sitterSchedule= sitterScheduleRepository.findById(scheduleId).orElseThrow(()->new RuntimeException("Khong tim thay lich ranh: "+scheduleId+". Vui long kiem tra lai."));
        int newVisit = request.visitCapacity() != null ? request.visitCapacity() : sitterSchedule.getVisitCapacity();
        int newBoarding = request.boardingCapacity() != null ? request.boardingCapacity() : sitterSchedule.getBoardingCapacity();
        if (newVisit < sitterSchedule.getVisitBooked()
                || newBoarding < sitterSchedule.getBoardingBooked()
                || (newVisit + newBoarding) <= 0) {
            throw new IllegalArgumentException("Truong cap nhat kha nang nhan dich vu khong hop le.");
        }
        sitterScheduleMapper.updateSitterSchedule(sitterSchedule,request);
        return sitterScheduleMapper.toSitterScheduleResponse(sitterScheduleRepository.save(sitterSchedule));
    }
    @Transactional
    public void deleteByIdSitterSchedule( String scheduleId){
        SitterSchedule sitterSchedule=sitterScheduleRepository.findById(scheduleId).orElseThrow(()->new RuntimeException("Khong tim thay lich rach can xoa"));
        if(sitterSchedule.getBoardingBooked()>0 || sitterSchedule.getVisitBooked()>0)
            throw new RuntimeException("Khong the xoa lich ranh da co khach dat");
        sitterScheduleRepository.delete(sitterSchedule);
    }

    public List<SitterScheduleResponse> getSitterScheduleD2D(String sitterId, LocalDate from, LocalDate to){
        if(from.isAfter(to))
            throw new IllegalArgumentException("Ngay bat dau tim kiem khong duoc sau ngay ket thuc.");
        return sitterScheduleMapper.toListSitterScheduleResponse(sitterScheduleRepository.findBySitterIdAndWorkDateBetweenOrderByWorkDateAsc(sitterId,from,to));
    }
}
