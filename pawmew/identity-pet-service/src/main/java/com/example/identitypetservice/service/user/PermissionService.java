package com.example.identitypetservice.service.user;

import com.example.identitypetservice.dto.request.user.PermissionRequest;
import com.example.identitypetservice.dto.response.user.PermissionResponse;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.user.PermissionMapper;
import com.example.identitypetservice.model.user.Permission;
import com.example.identitypetservice.model.user.Role;
import com.example.identitypetservice.repository.user.PermissionRepository;
import com.example.identitypetservice.repository.user.RoleRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PermissionService {

    PermissionRepository permissionRepository;
    RoleRepository roleRepository;
    PermissionMapper permissionMapper;

    @Transactional
    public PermissionResponse create(PermissionRequest request) {
        if (permissionRepository.existsById(request.getName())) {
            throw new AppException(ErrorCode.PERMISSION_EXISTED);
        }
        Permission permission = permissionMapper.toPermission(request);
        return permissionMapper.toPermissionResponse(permissionRepository.save(permission));
    }

    public List<PermissionResponse> getAll() {
        return permissionRepository.findAll()
                .stream()
                .map(permissionMapper::toPermissionResponse)
                .toList();
    }

    public PermissionResponse getById(String permissionName) {
        return permissionMapper.toPermissionResponse(findPermission(permissionName));
    }

    @Transactional
    public PermissionResponse update(String permissionName, PermissionRequest request) {
        Permission permission = findPermission(permissionName);
        permissionMapper.updatePermission(permission, request);
        return permissionMapper.toPermissionResponse(permissionRepository.save(permission));
    }

    @Transactional
    public void delete(String permissionName) {
        Permission permission = findPermission(permissionName);
        for (Role role : roleRepository.findAll()) {
            if (role.getPermissions().remove(permission)) {
                roleRepository.save(role);
            }
        }
        permissionRepository.delete(permission);
    }

    private Permission findPermission(String permissionName) {
        return permissionRepository.findById(permissionName)
                .orElseThrow(() -> new AppException(ErrorCode.PERMISSION_NOT_FOUND));
    }
}
