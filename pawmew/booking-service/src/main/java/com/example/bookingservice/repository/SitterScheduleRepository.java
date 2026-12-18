package com.example.bookingservice.repository;

import com.example.bookingservice.model.SitterSchedule;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.time.LocalDate;
import java.util.List;

public interface SitterScheduleRepository extends JpaRepository<SitterSchedule, String> {

    boolean existsBySitterIdAndWorkDate(String sitterId, LocalDate workDate);

    SitterSchedule findBySitterIdAndWorkDate(String sitterId, LocalDate workDate);

    // TODO: Thêm các query tìm lịch theo khoảng ngày/giờ
    //       (ví dụ: ...Between(...), ...GreaterThanEqualAnd...LessThanEqual(...), hoặc @Query JPQL)
    List<SitterSchedule> findBySitterIdAndWorkDateBetweenOrderByWorkDateAsc(
            String sitterId,
            LocalDate from,
            LocalDate to
    );

    // TODO: Thêm query có khóa bi quan @Lock(LockModeType.PESSIMISTIC_WRITE)
    //       để chống đặt trùng lịch cùng lúc (Concurrency)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<SitterSchedule> findForUpdateBySitterIdAndWorkDateBetweenOrderByWorkDateAsc(
            String sitterId,
            LocalDate from,
            LocalDate to
    );
}
