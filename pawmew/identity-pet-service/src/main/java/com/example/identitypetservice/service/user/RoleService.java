package com.example.identitypetservice.service.user;

import com.example.identitypetservice.dto.request.user.RoleRequest;
import com.example.identitypetservice.dto.response.user.RoleResponse;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.user.RoleMapper;
import com.example.identitypetservice.model.user.Permission;
import com.example.identitypetservice.model.user.Role;
import com.example.identitypetservice.repository.user.PermissionRepository;
import com.example.identitypetservice.repository.user.RoleRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RoleService {

    RoleRepository roleRepository;
    PermissionRepository permissionRepository;
    RoleMapper roleMapper;

    @Transactional
    public RoleResponse create(RoleRequest request) {
        if (roleRepository.existsById(request.name())) {
            throw new AppException(ErrorCode.ROLE_EXISTED);
        }
        Role role = roleMapper.toRole(request);
        role.setPermissions(resolvePermissions(request.permissions()));
        return roleMapper.toRoleResponse(roleRepository.save(role));
    }

    public List<RoleResponse> getAll() {
        return roleRepository.findAll()
                .stream()
                .map(roleMapper::toRoleResponse)
                .toList();
    }

    public RoleResponse getById(String roleName) {
        return roleMapper.toRoleResponse(findRole(roleName));
    }

    @Transactional
    public RoleResponse update(String roleName, RoleRequest request) {
        Role role = findRole(roleName);
        roleMapper.updateRole(role, request);
        if (request.permissions() != null) {
            role.setPermissions(resolvePermissions(request.permissions()));
        }
        return roleMapper.toRoleResponse(roleRepository.save(role));
    }

    @Transactional
    public void delete(String roleName) {
        roleRepository.delete(findRole(roleName));
    }

    private Role findRole(String roleName) {
        return roleRepository.findById(roleName)
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_FOUND));
    }

    private Set<Permission> resolvePermissions(Set<String> permissionNames) {
        if (permissionNames == null || permissionNames.isEmpty()) {
            return new HashSet<>();
        }
        List<Permission> permissions = permissionRepository.findAllById(permissionNames);
        if (permissions.size() != permissionNames.size()) {
            throw new AppException(ErrorCode.PERMISSION_NOT_FOUND);
        }
        return new HashSet<>(permissions);
    }
}
