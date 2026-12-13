package com.example.identitypetservice.repository.pet;

import com.example.identitypetservice.model.pet.Pet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PetRepository extends JpaRepository<Pet, String> {
    List<Pet> findAllByOwner_Id(String ownerId);

    Optional<Pet> findByIdAndOwner_Id(String id, String ownerId);
}
