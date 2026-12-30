package com.example.identitypetservice.controller.news;

import com.example.identitypetservice.dto.request.news.NewsCreateRequest;
import com.example.identitypetservice.dto.request.news.NewsUpdateRequest;
import com.example.identitypetservice.dto.response.ApiResponse;
import com.example.identitypetservice.dto.response.news.NewsDetailResponse;
import com.example.identitypetservice.dto.response.news.NewsResponse;
import com.example.identitypetservice.enums.NewsStatus;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.service.news.NewsService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/identity/news")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NewsController {

    NewsService newsService;

    @GetMapping
    public ApiResponse<List<NewsResponse>> getPublishedNews(
            @RequestParam(required = false) String newsCategoryId,
            @RequestParam(required = false) String animalCategoryId,
            @RequestParam(required = false) Boolean featured
    ) {
        return ApiResponse.<List<NewsResponse>>builder()
                .result(newsService.getPublished(newsCategoryId, animalCategoryId, featured))
                .build();
    }

    @GetMapping("/{slug}")
    public ApiResponse<NewsDetailResponse> getPublishedBySlug(@PathVariable String slug) {
        return ApiResponse.<NewsDetailResponse>builder()
                .result(newsService.getPublishedBySlug(slug))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/all")
    public ApiResponse<List<NewsResponse>> getAllNewsForAdmin(
            @RequestParam(required = false) NewsStatus status
    ) {
        return ApiResponse.<List<NewsResponse>>builder()
                .result(newsService.getAllForAdmin(status))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/id/{newsId}")
    public ApiResponse<NewsDetailResponse> getNewsDetailForAdmin(@PathVariable String newsId) {
        return ApiResponse.<NewsDetailResponse>builder()
                .result(newsService.getDetailForAdmin(newsId))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ApiResponse<NewsDetailResponse> createNews(@Valid @RequestBody NewsCreateRequest request) {
        return ApiResponse.<NewsDetailResponse>builder()
                .result(newsService.create(currentUserId(), request))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{newsId}")
    public ApiResponse<NewsDetailResponse> updateNews(
            @PathVariable String newsId,
            @Valid @RequestBody NewsUpdateRequest request
    ) {
        return ApiResponse.<NewsDetailResponse>builder()
                .result(newsService.update(newsId, request))
                .build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{newsId}")
    public ApiResponse<Void> deleteNews(@PathVariable String newsId) {
        newsService.delete(newsId);
        return ApiResponse.<Void>builder().build();
    }

    private String currentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return auth.getName();
    }
}
