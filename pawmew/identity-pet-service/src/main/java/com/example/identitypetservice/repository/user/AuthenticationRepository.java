package com.example.identitypetservice.repository.user;

import com.example.identitypetservice.model.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AuthenticationRepository extends JpaRepository<User, String> {

    boolean existsByEmail(String email);

    Optional<User> findByEmailIgnoreCase(String email);
}
