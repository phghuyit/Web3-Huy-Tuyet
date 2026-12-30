package com.example.identitypetservice.controller.pet;

import com.example.identitypetservice.dto.request.pet.AnimalCategoryCreateRequest;
import com.example.identitypetservice.dto.request.pet.AnimalCategoryUpdateRequest;
import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.response.pet.AnimalCategoryResponse;
import com.example.identitypetservice.service.pet.AnimalCategoryService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity/animal-categories")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AnimalCategoryController {

    AnimalCategoryService animalCategoryService;

    @GetMapping
    public ApiResponse<List<AnimalCategoryResponse>> getActiveCategories() {
        return ApiResponse.<List<AnimalCategoryResponse>>builder()
                .result(animalCategoryService.getActive())
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/all")
    public ApiResponse<List<AnimalCategoryResponse>> getAllCategories() {
        return ApiResponse.<List<AnimalCategoryResponse>>builder()
                .result(animalCategoryService.getAll())
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ApiResponse<AnimalCategoryResponse> createCategory(
            @Valid @RequestBody AnimalCategoryCreateRequest request
    ) {
        return ApiResponse.<AnimalCategoryResponse>builder()
                .result(animalCategoryService.create(request))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{categoryId}")
    public ApiResponse<AnimalCategoryResponse> updateCategory(
            @PathVariable String categoryId,
            @Valid @RequestBody AnimalCategoryUpdateRequest request
    ) {
        return ApiResponse.<AnimalCategoryResponse>builder()
                .result(animalCategoryService.update(categoryId, request))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{categoryId}")
    public ApiResponse<Void> deleteCategory(@PathVariable String categoryId) {
        animalCategoryService.delete(categoryId);
        return ApiResponse.<Void>builder().build();
    }
}
