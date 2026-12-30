package com.example.identitypetservice.controller.news;

import com.example.identitypetservice.dto.request.news.NewsCategoryCreateRequest;
import com.example.identitypetservice.dto.request.news.NewsCategoryUpdateRequest;
import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.response.news.NewsCategoryResponse;
import com.example.identitypetservice.service.news.NewsCategoryService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity/news-categories")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NewsCategoryController {

    NewsCategoryService newsCategoryService;

    @GetMapping
    public ApiResponse<List<NewsCategoryResponse>> getActiveCategories() {
        return ApiResponse.<List<NewsCategoryResponse>>builder()
                .result(newsCategoryService.getActive())
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/all")
    public ApiResponse<List<NewsCategoryResponse>> getAllCategories() {
        return ApiResponse.<List<NewsCategoryResponse>>builder()
                .result(newsCategoryService.getAll())
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ApiResponse<NewsCategoryResponse> createCategory(
            @Valid @RequestBody NewsCategoryCreateRequest request
    ) {
        return ApiResponse.<NewsCategoryResponse>builder()
                .result(newsCategoryService.create(request))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{categoryId}")
    public ApiResponse<NewsCategoryResponse> updateCategory(
            @PathVariable String categoryId,
            @Valid @RequestBody NewsCategoryUpdateRequest request
    ) {
        return ApiResponse.<NewsCategoryResponse>builder()
                .result(newsCategoryService.update(categoryId, request))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{categoryId}")
    public ApiResponse<Void> deleteCategory(@PathVariable String categoryId) {
        newsCategoryService.delete(categoryId);
        return ApiResponse.<Void>builder().build();
    }
}
