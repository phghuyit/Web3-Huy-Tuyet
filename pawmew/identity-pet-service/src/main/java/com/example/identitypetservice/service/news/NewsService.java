package com.example.identitypetservice.service.news;

import com.example.identitypetservice.mapper.news.NewsMapper;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
import com.example.identitypetservice.repository.news.NewsCategoryRepository;
import com.example.identitypetservice.repository.news.NewsContentRepository;
import com.example.identitypetservice.repository.news.NewsRepository;
import com.example.identitypetservice.repository.user.UserRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NewsService {

    NewsRepository newsRepository;
    NewsContentRepository newsContentRepository;
    NewsCategoryRepository newsCategoryRepository;
    AnimalCategoryRepository animalCategoryRepository;
    UserRepository userRepository;
    NewsMapper newsMapper;

    // TODO: Viết logic tạo/cập nhật bài viết (gán NewsCategory, AnimalCategory nếu có, User author,
    //       liên kết 1-1 NewsContent với News qua @MapsId, và set publishedAt khi status là PUBLISHED)

    // TODO: Viết logic lấy danh sách / chi tiết tin tức theo slug hoặc id (có thể kết hợp Redis Cache)
}
