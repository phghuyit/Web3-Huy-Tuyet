package com.example.identitypetservice.repository.sitter;

import com.example.identitypetservice.model.sitter.SitterProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;


@Repository
public interface SitterProfileRepository extends JpaRepository<SitterProfile, String>,
        JpaSpecificationExecutor<SitterProfile> {
}
