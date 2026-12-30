package com.example.identitypetservice.repository.sitter;

import com.example.identitypetservice.enums.ServiceType;
import com.example.identitypetservice.model.sitter.SitterService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SitterServiceRepository extends JpaRepository<SitterService, String> {
    List<SitterService> findAllBySitter_UserId(String sitterId);

    List<SitterService> findAllBySitter_UserIdInAndIsActiveTrue(List<String> sitterIds);

    Optional<SitterService> findByIdAndSitter_UserId(String id, String sitterId);

    boolean existsBySitter_UserIdAndAnimalCategory_IdAndServiceType(
            String sitterId, String animalCategoryId, ServiceType serviceType);

    boolean existsBySitter_UserIdAndAnimalCategory_IdAndServiceTypeAndIdNot(
            String sitterId, String animalCategoryId, ServiceType serviceType, String id);
}
