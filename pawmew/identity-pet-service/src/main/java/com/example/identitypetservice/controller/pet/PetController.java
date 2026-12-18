package com.example.identitypetservice.controller.pet;

import com.example.identitypetservice.dto.response.pet.PetResponse;
import com.example.identitypetservice.service.pet.PetService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PetController {

    PetService petService;

    // Sửa lại: lấy ownerId từ JWT sau khi có xác thực
    @GetMapping("/pet/{petId}")
    public PetResponse getPetById(@PathVariable String petId) {
        return petService.getById("d7c7f57c-3ac1-4093-b08e-3dfa00ff4f04", petId);
    }
}
