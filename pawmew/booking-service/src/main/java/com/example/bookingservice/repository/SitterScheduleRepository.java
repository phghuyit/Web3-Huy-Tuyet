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

    List<SitterSchedule> findBySitterIdAndWorkDateBetweenOrderByWorkDateAsc(
            String sitterId,
            LocalDate from,
            LocalDate to
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<SitterSchedule> findForUpdateBySitterIdAndWorkDateBetweenOrderByWorkDateAsc(
            String sitterId,
            LocalDate from,
            LocalDate to
    );
}
