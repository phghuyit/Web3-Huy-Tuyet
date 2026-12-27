package com.example.identitypetservice.config;

import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@Slf4j
@RequiredArgsConstructor
public class ApplicationInitConfig {
    private final PasswordEncoder passwordEncoder;
    @Bean
    ApplicationRunner applicationRunner(UserRepository userRepository){
        return args -> {
            if(userRepository.findByEmailIgnoreCase("admin@gmail.com").isEmpty()){
                User admin=User.builder()
                        .email("admin@gmail.com")
                        .passwordHash(passwordEncoder.encode("123456"))
                        .status(UserStatus.ACTIVE)
                        .fullName("admin")
                        .build();
                userRepository.save(admin);
                log.warn("Da tao tai khoan admin thanh cong!");
            }
        };
    }
}
