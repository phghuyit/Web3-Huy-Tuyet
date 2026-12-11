package com.example.identitypetservice.service.news;

import com.example.identitypetservice.mapper.news.NewsCategoryMapper;
import com.example.identitypetservice.repository.news.NewsCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NewsCategoryService {

    private final NewsCategoryRepository newsCategoryRepository;
    private final NewsCategoryMapper newsCategoryMapper;

    // TODO: Viết logic CRUD cho danh mục tin tức (NewsCategory)
}
