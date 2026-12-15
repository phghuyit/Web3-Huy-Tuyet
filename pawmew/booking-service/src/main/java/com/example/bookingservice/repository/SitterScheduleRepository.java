package com.example.bookingservice.repository;

import com.example.bookingservice.model.SitterSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface SitterScheduleRepository extends JpaRepository<SitterSchedule, String> {
    boolean existsBySitterIdAndWorkDate(String sitterId, LocalDate workDate);

    // TODO: Thêm các query tìm lịch theo khoảng ngày/giờ
    //       (ví dụ: ...Between(...), ...GreaterThanEqualAnd...LessThanEqual(...), hoặc @Query JPQL)

    // TODO: Thêm query có khóa bi quan @Lock(LockModeType.PESSIMISTIC_WRITE)
    //       để chống đặt trùng lịch cùng lúc (Concurrency)
}
