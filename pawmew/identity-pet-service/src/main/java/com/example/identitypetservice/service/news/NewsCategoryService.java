package com.example.identitypetservice.service.news;

import com.example.identitypetservice.dto.request.news.NewsCategoryCreateRequest;
import com.example.identitypetservice.dto.request.news.NewsCategoryUpdateRequest;
import com.example.identitypetservice.dto.response.news.NewsCategoryResponse;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.news.NewsCategoryMapper;
import com.example.identitypetservice.model.news.NewsCategory;
import com.example.identitypetservice.repository.news.NewsCategoryRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NewsCategoryService {

    NewsCategoryRepository newsCategoryRepository;
    NewsCategoryMapper newsCategoryMapper;

    public List<NewsCategoryResponse> getActive() {
        return newsCategoryMapper.toResponseList(
                newsCategoryRepository.findAllByIsActiveTrueOrderByDisplayOrderAsc()
        );
    }

    public List<NewsCategoryResponse> getAll() {
        return newsCategoryMapper.toResponseList(
                newsCategoryRepository.findAll(Sort.by("displayOrder"))
        );
    }

    @Transactional
    public NewsCategoryResponse create(NewsCategoryCreateRequest request) {
        if (newsCategoryRepository.existsBySlug(request.getSlug())) {
            throw new AppException(ErrorCode.NEWS_CATEGORY_EXISTED);
        }
        NewsCategory category = newsCategoryMapper.toEntity(request);
        return newsCategoryMapper.toResponse(newsCategoryRepository.saveAndFlush(category));
    }

    @Transactional
    public NewsCategoryResponse update(String id, NewsCategoryUpdateRequest request) {
        NewsCategory category = findCategory(id);
        if (request.getSlug() != null && newsCategoryRepository.existsBySlugAndIdNot(request.getSlug(), id)) {
            throw new AppException(ErrorCode.NEWS_CATEGORY_EXISTED);
        }
        newsCategoryMapper.updateEntity(category, request);
        return newsCategoryMapper.toResponse(newsCategoryRepository.saveAndFlush(category));
    }

    @Transactional
    public void delete(String id) {
        NewsCategory category = findCategory(id);
        category.setIsActive(false);
        newsCategoryRepository.save(category);
    }

    private NewsCategory findCategory(String id) {
        return newsCategoryRepository.findById(id).orElseThrow(() ->
                new AppException(ErrorCode.NEWS_CATEGORY_NOT_FOUND));
    }
}
