package com.example.identitypetservice.mapper.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterProfileCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterProfileUpdateRequest;
import com.example.identitypetservice.dto.response.sitter.SitterProfilePrivateResponse;
import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.model.sitter.SitterProfile;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface SitterProfileMapper {

    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "kycStatus", ignore = true)
    @Mapping(target = "kycSubmittedAt", ignore = true)
    @Mapping(target = "kycReviewedAt", ignore = true)
    @Mapping(target = "kycReviewedBy", ignore = true)
    @Mapping(target = "kycRejectReason", ignore = true)
    @Mapping(target = "ratingSum", ignore = true)
    @Mapping(target = "ratingCount", ignore = true)
    @Mapping(target = "rating", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    SitterProfile toEntity(SitterProfileCreateRequest request);

    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "kycStatus", ignore = true)
    @Mapping(target = "kycSubmittedAt", ignore = true)
    @Mapping(target = "kycReviewedAt", ignore = true)
    @Mapping(target = "kycReviewedBy", ignore = true)
    @Mapping(target = "kycRejectReason", ignore = true)
    @Mapping(target = "ratingSum", ignore = true)
    @Mapping(target = "ratingCount", ignore = true)
    @Mapping(target = "rating", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntity(SitterProfileUpdateRequest request, @MappingTarget SitterProfile entity);

    SitterProfileResponse toResponse(SitterProfile entity);

    @Mapping(source = "kycReviewedBy.id", target = "kycReviewedById")
    SitterProfilePrivateResponse toPrivateResponse(SitterProfile entity);
}
