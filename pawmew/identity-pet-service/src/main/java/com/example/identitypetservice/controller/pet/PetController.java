package com.example.identitypetservice.controller.pet;

import com.example.identitypetservice.dto.request.pet.PetCreateRequest;
import com.example.identitypetservice.dto.request.pet.PetUpdateRequest;
import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.response.pet.PetResponse;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.service.pet.PetService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class PetController {

    PetService petService;

    @GetMapping("/pet/{petId}")
    public PetResponse getPetById(@PathVariable String petId) {
        return petService.getPublicById(petId);
    }

    @GetMapping("/pets/my")
    public ApiResponse<List<PetResponse>> getMyPets() {
        return ApiResponse.<List<PetResponse>>builder()
                .result(petService.getAll(currentUserId()))
                .build();
    }

    @PostMapping("/pets")
    public ApiResponse<PetResponse> createPet(@Valid @RequestBody PetCreateRequest request) {
        return ApiResponse.<PetResponse>builder()
                .result(petService.create(currentUserId(), request))
                .build();
    }

    @PutMapping("/pets/{petId}")
    public ApiResponse<PetResponse> updatePet(
            @PathVariable String petId,
            @Valid @RequestBody PetUpdateRequest request
    ) {
        return ApiResponse.<PetResponse>builder()
                .result(petService.update(currentUserId(), petId, request))
                .build();
    }

    @DeleteMapping("/pets/{petId}")
    public ApiResponse<Void> deletePet(@PathVariable String petId) {
        petService.delete(currentUserId(), petId);
        return ApiResponse.<Void>builder().build();
    }

    private String currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth.getName();
    }
}
