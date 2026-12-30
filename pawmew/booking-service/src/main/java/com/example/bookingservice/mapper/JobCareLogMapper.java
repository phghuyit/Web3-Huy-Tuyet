package com.example.bookingservice.mapper;

import com.example.bookingservice.dto.response.JobCareLogResponse;
import com.example.bookingservice.model.JobCareLog;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface JobCareLogMapper {

    @Mapping(source = "booking.id", target = "bookingId")
    JobCareLogResponse toResponse(JobCareLog entity);

    List<JobCareLogResponse> toResponseList(List<JobCareLog> entities);
}
