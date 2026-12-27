package com.example.identitypetservice.mapper.user;

import com.example.identitypetservice.dto.request.user.PermissionRequest;
import com.example.identitypetservice.dto.response.user.PermissionResponse;
import com.example.identitypetservice.model.user.Permission;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(componentModel = "spring")
public interface PermissionMapper {

    Permission toPermission(PermissionRequest request);

    PermissionResponse toPermissionResponse(Permission permission);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "name", ignore = true)
    void updatePermission(@MappingTarget Permission permission, PermissionRequest request);
}
