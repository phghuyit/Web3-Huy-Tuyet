package com.example.identitypetservice.mapper.sitter;

import com.example.identitypetservice.dto.request.sitter.SitterProfileCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterProfileUpdateRequest;
import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.dto.response.sitter.SitterProfilePrivateResponse;
import org.springframework.stereotype.Component;

@Component
public class SitterProfileMapper {

    public SitterProfile toEntity(SitterProfileCreateRequest request) {
        SitterProfile entity = new SitterProfile();
        entity.setBio(request.getBio());
        entity.setCertifications(request.getCertifications());
        entity.setExperienceYears(request.getExperienceYears());
        entity.setProvince(request.getProvince());
        entity.setDistrict(request.getDistrict());
        entity.setAddressDetail(request.getAddressDetail());
        entity.setFacilityPhotoUrls(request.getFacilityPhotoUrls());
        entity.setKycDocumentUrls(request.getKycDocumentUrls());
        entity.setBankName(request.getBankName());
        entity.setBankAccountNo(request.getBankAccountNo());
        entity.setBankAccountHolder(request.getBankAccountHolder());
        entity.setIsAcceptingBookings(request.getIsAcceptingBookings());
        return entity;
    }

    public void updateEntity(SitterProfileUpdateRequest request, SitterProfile entity) {
        entity.setBio(request.getBio());
        entity.setCertifications(request.getCertifications());
        entity.setExperienceYears(request.getExperienceYears());
        entity.setProvince(request.getProvince());
        entity.setDistrict(request.getDistrict());
        entity.setAddressDetail(request.getAddressDetail());
        entity.setFacilityPhotoUrls(request.getFacilityPhotoUrls());
        entity.setKycDocumentUrls(request.getKycDocumentUrls());
        entity.setBankName(request.getBankName());
        entity.setBankAccountNo(request.getBankAccountNo());
        entity.setBankAccountHolder(request.getBankAccountHolder());
        entity.setIsAcceptingBookings(request.getIsAcceptingBookings());
    }

    public SitterProfileResponse toResponse(SitterProfile entity) {
        SitterProfileResponse response = new SitterProfileResponse();
        response.setUserId(entity.getUserId());
        response.setBio(entity.getBio());
        response.setCertifications(entity.getCertifications());
        response.setExperienceYears(entity.getExperienceYears());
        response.setProvince(entity.getProvince());
        response.setDistrict(entity.getDistrict());
        response.setFacilityPhotoUrls(entity.getFacilityPhotoUrls());
        response.setKycStatus(entity.getKycStatus());
        response.setIsAcceptingBookings(entity.getIsAcceptingBookings());
        response.setRatingSum(entity.getRatingSum());
        response.setRatingCount(entity.getRatingCount());
        response.setRating(entity.getRating());
        return response;
    }

    // Service chỉ dùng response này cho chủ hồ sơ hoặc admin có quyền.
    public SitterProfilePrivateResponse toPrivateResponse(SitterProfile entity) {
        SitterProfilePrivateResponse response = new SitterProfilePrivateResponse();
        response.setUserId(entity.getUserId());
        response.setBio(entity.getBio());
        response.setCertifications(entity.getCertifications());
        response.setExperienceYears(entity.getExperienceYears());
        response.setProvince(entity.getProvince());
        response.setDistrict(entity.getDistrict());
        response.setFacilityPhotoUrls(entity.getFacilityPhotoUrls());
        response.setKycStatus(entity.getKycStatus());
        response.setIsAcceptingBookings(entity.getIsAcceptingBookings());
        response.setRatingSum(entity.getRatingSum());
        response.setRatingCount(entity.getRatingCount());
        response.setRating(entity.getRating());
        response.setAddressDetail(entity.getAddressDetail());
        response.setKycDocumentUrls(entity.getKycDocumentUrls());
        response.setBankName(entity.getBankName());
        response.setBankAccountNo(entity.getBankAccountNo());
        response.setBankAccountHolder(entity.getBankAccountHolder());
        response.setKycSubmittedAt(entity.getKycSubmittedAt());
        response.setKycReviewedAt(entity.getKycReviewedAt());
        if (entity.getKycReviewedBy() != null) {
            response.setKycReviewedById(entity.getKycReviewedBy().getId());
        }
        response.setKycRejectReason(entity.getKycRejectReason());
        response.setCreatedAt(entity.getCreatedAt());
        response.setUpdatedAt(entity.getUpdatedAt());
        return response;
    }
}
