package com.example.identitypetservice.config;

import com.example.identitypetservice.enums.UserRole;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.model.user.Role;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.user.RoleRepository;
import com.example.identitypetservice.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashSet;
import java.util.Set;

@Configuration
@Slf4j
@RequiredArgsConstructor
public class ApplicationInitConfig {
    private final PasswordEncoder passwordEncoder;

    @Bean
    ApplicationRunner applicationRunner(UserRepository userRepository, RoleRepository roleRepository) {
        return args -> {
            if (userRepository.findByEmailIgnoreCase("admin@gmail.com").isEmpty()) {
                Role adminRole = roleRepository.findById(UserRole.ADMIN.name())
                        .orElseGet(() -> roleRepository.save(Role.builder()
                                .name(UserRole.ADMIN.name())
                                .description("Quản trị viên hệ thống")
                                .build()));
                User admin = User.builder()
                        .email("admin@gmail.com")
                        .passwordHash(passwordEncoder.encode("123456"))
                        .status(UserStatus.ACTIVE)
                        .fullName("admin")
                        .roles(new HashSet<>(Set.of(adminRole)))
                        .build();
                userRepository.save(admin);
                log.warn("Đã tạo tài khoản admin thành công!");
            }
        };
    }
}
