package com.example.identitypetservice.service.news;

import com.example.identitypetservice.mapper.news.NewsMapper;
import com.example.identitypetservice.repository.news.NewsCategoryRepository;
import com.example.identitypetservice.repository.news.NewsContentRepository;
import com.example.identitypetservice.repository.news.NewsRepository;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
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

}
