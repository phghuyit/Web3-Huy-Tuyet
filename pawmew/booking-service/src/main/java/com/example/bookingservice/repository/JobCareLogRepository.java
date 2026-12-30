package com.example.bookingservice.repository;

import com.example.bookingservice.model.JobCareLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobCareLogRepository extends JpaRepository<JobCareLog, String> {

    List<JobCareLog> findAllByBooking_IdOrderByLoggedAtDesc(String bookingId);
}
