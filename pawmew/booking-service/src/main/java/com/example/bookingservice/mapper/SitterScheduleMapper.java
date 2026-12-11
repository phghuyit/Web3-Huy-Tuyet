package com.example.bookingservice.mapper;

import com.example.bookingservice.dto.request.schedule.SitterScheduleCreationRequest;
import com.example.bookingservice.dto.request.schedule.SitterScheduleUpdateRequest;
import com.example.bookingservice.dto.response.SitterScheduleResponse;
import com.example.bookingservice.model.SitterSchedule;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

import java.util.List;

@Mapper(componentModel = "spring")
public interface SitterScheduleMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "boardingBooked", ignore = true)
    @Mapping(target = "visitBooked", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "isAvailable", defaultValue = "true")
    SitterSchedule toSitterSchedule(SitterScheduleCreationRequest request);

    SitterScheduleResponse toSitterScheduleResponse(SitterSchedule schedule);

    List<SitterScheduleResponse> toListSitterScheduleResponse(List<SitterSchedule> schedules);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "sitterId", ignore = true)
    @Mapping(target = "workDate", ignore = true)
    @Mapping(target = "boardingBooked", ignore = true)
    @Mapping(target = "visitBooked", ignore = true)
    @Mapping(target = "version", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateSitterSchedule(@MappingTarget SitterSchedule schedule, SitterScheduleUpdateRequest request);
}
