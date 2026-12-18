package com.example.identitypetservice.service.user;

import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.request.user.UserUpdateRequest;
import com.example.identitypetservice.dto.response.user.UserResponse;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.user.UserMapper;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.ArrayList;
import java.util.Locale;

@Service
@Validated
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserService {

    UserRepository userRepository;
    UserMapper userMapper;
    // Thêm
    @Transactional
    public UserResponse create(@NotNull @Valid UserCreateRequest request) {
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder(10);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new AppException(ErrorCode.USER_EXISTED);
        }
        String phone = normalizePhone(request.getPhone());
        checkPhone(phone, null);
        if (request.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu vượt quá 72 byte UTF-8");
        }
        User user = userMapper.toEntity(request);
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        return userMapper.toResponse(userRepository.saveAndFlush(user));
    }

    // Xem tất cả
    public List<UserResponse> getAll() {
        List<UserResponse> responses = new ArrayList<>();
        for (User user : userRepository.findAll()) {
            responses.add(userMapper.toResponse(user));
        }
        return responses;
    }

    // Xem chi tiết
    public UserResponse getById(@NotNull String id) {
        return userMapper.toResponse(findUser(id));
    }

    // Sửa
    @Transactional
    public UserResponse update(@NotNull String id, @NotNull @Valid UserUpdateRequest request) {
        User user = findUser(id);
        String phone = normalizePhone(request.getPhone());
        checkPhone(phone, id);
        userMapper.updateEntity(request, user);
        user.setPhone(phone);
        return userMapper.toResponse(userRepository.saveAndFlush(user));
    }

    // Xóa mềm
    @Transactional
    public void delete(@NotNull String id) {
        userRepository.delete(findUser(id));
    }

    // Các hàm hỗ trợ kiểm tra dữ liệu
    private User findUser(String id) {
        return userRepository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng"));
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
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Số điện thoại đã được sử dụng");
        }
    }
}
