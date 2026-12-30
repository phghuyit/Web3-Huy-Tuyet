package com.example.identitypetservice.service.user;

import com.example.identitypetservice.dto.request.user.ChangePasswordRequest;
import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.request.user.UserUpdateByAdRequest;
import com.example.identitypetservice.dto.request.user.UserUpdateRequest;
import com.example.identitypetservice.dto.response.user.AdminUserResponse;
import com.example.identitypetservice.dto.response.user.PublicUserResponse;
import com.example.identitypetservice.dto.response.user.UserResponse;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.user.UserMapper;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.user.RoleRepository;
import com.example.identitypetservice.repository.user.UserRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserService {

    UserRepository userRepository;
    UserMapper userMapper;
    PasswordEncoder passwordEncoder;
    RoleRepository roleRepository;
    @Transactional
    public UserResponse create(UserCreateRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new AppException(ErrorCode.USER_EXISTED);
        }
        String phone = normalizePhone(request.getPhone());
        checkPhone(phone, null);
        if (request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new AppException(ErrorCode.PASSWORD_TOO_LONG);
        }
        User user = userMapper.toUser(request);
        user.setEmail(email);
        user.setPhone(phone);
        var customerRole=roleRepository.findById("CUSTOMER").orElseThrow(()->new AppException(ErrorCode.ROLE_NOT_FOUND));
        user.setRoles(new HashSet<>(Set.of(customerRole)));
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        return userMapper.toResponse(userRepository.saveAndFlush(user));
    }

    public List<UserResponse> getAll() {
        return userRepository.findAll().stream()
                .map(userMapper::toResponse)
                .toList();
    }

    public UserResponse getById(String id) {
        return userMapper.toResponse(findUser(id));
    }

    public PublicUserResponse getPublicById(String id) {
        return userMapper.toPublicResponse(findUser(id));
    }

    public AdminUserResponse getByIdForAdmin(String id) {
        return userMapper.toAdminResponse(findUser(id));
    }

    public List<AdminUserResponse> getAllForAdmin() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(userMapper::toAdminResponse)
                .toList();
    }

    @Transactional
    public AdminUserResponse updateStatusForAdmin(String id, UserStatus status) {
        User user = findUser(id);
        if (user.getRoles().stream().anyMatch(r -> "ADMIN".equals(r.getName()))) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }
        user.setStatus(status);
        return userMapper.toAdminResponse(userRepository.saveAndFlush(user));
    }

    public UserResponse getMyInfo() {
        return userMapper.toResponse(findUser(currentUserId()));
    }

    @Transactional
    public UserResponse updateMyInfo(UserUpdateRequest request) {
        return update(currentUserId(), request);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        User user = findUser(currentUserId());
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }
        if (request.getNewPassword().equals(request.getCurrentPassword())) {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }
        if (request.getNewPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new AppException(ErrorCode.PASSWORD_TOO_LONG);
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.saveAndFlush(user);
    }

    @Transactional
    public UserResponse update(String id, UserUpdateRequest request) {
        User user = findUser(id);
        String phone = normalizePhone(request.getPhone());
        checkPhone(phone, id);
        userMapper.updateEntity(request, user);
        user.setPhone(phone);
        return userMapper.toResponse(userRepository.saveAndFlush(user));
    }
    @Transactional
    @PreAuthorize("hasRole('ADMIN')")
    public AdminUserResponse updateByAdmin(String id, UserUpdateByAdRequest req) {
        User user = findUser(id);
        String phone = normalizePhone(req.getPhone());
        checkPhone(phone, id);
        userMapper.updateUserByAd(req, user);
        user.setPhone(phone);
        if (req.getRoles() != null) {
            var roles = roleRepository.findAllById(req.getRoles());
            if (roles.size() != req.getRoles().size()) {
                throw new AppException(ErrorCode.ROLE_NOT_FOUND);
            }
            user.setRoles(new HashSet<>(roles));
        }
        return userMapper.toAdminResponse(userRepository.saveAndFlush(user));
    }
    @Transactional
    public void delete(String id) {
        userRepository.delete(findUser(id));
    }

    private String currentUserId() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth.getName();
    }

    private User findUser(String id) {
        return userRepository.findById(id).orElseThrow(() ->
                new AppException(ErrorCode.USER_NOT_EXISTED));
    }

    private String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return null;
        }
        return phone.trim();
    }

    private void checkPhone(String phone, String id) {
        if (phone == null) {
            return;
        }
        boolean exists;
        if (id == null) {
            exists = userRepository.existsByPhone(phone);
        } else {
            exists = userRepository.existsByPhoneAndIdNot(phone, id);
        }
        if (exists) {
            throw new AppException(ErrorCode.USER_EXISTED);
        }
    }
}
