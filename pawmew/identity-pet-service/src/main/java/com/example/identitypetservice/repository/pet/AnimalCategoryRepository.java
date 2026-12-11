package com.example.identitypetservice.repository.pet;

import com.example.identitypetservice.model.pet.AnimalCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AnimalCategoryRepository extends JpaRepository<AnimalCategory, String> {
    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, String id);

    List<AnimalCategory> findAllByIsActiveTrueOrderByDisplayOrderAsc();
}
