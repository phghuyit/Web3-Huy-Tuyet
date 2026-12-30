package com.example.identitypetservice.mapper.user;

import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.request.user.UserUpdateByAdRequest;
import com.example.identitypetservice.dto.request.user.UserUpdateRequest;
import com.example.identitypetservice.dto.response.user.AdminUserResponse;
import com.example.identitypetservice.dto.response.user.PublicUserResponse;
import com.example.identitypetservice.dto.response.user.UserResponse;
import com.example.identitypetservice.model.user.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring")
public interface UserMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "roles", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    User toUser(UserCreateRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "email", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "roles", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    void updateEntity(UserUpdateRequest request, @MappingTarget User entity);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "email", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "roles", ignore = true)
    @Mapping(target = "status", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    void updateUserByAd(UserUpdateByAdRequest request, @MappingTarget User entity);

    UserResponse toResponse(User entity);

    PublicUserResponse toPublicResponse(User entity);

    AdminUserResponse toAdminResponse(User entity);
}
