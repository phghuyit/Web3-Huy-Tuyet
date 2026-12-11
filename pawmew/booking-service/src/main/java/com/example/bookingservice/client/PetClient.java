package com.example.bookingservice.client;

import com.example.bookingservice.dto.client.PetClientResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "identity-pet-service",contextId = "petClient")
public interface PetClient {

    @GetMapping("api/identity/pet/{petId}")
    public PetClientResponse getPetById(@PathVariable String petId);
}
