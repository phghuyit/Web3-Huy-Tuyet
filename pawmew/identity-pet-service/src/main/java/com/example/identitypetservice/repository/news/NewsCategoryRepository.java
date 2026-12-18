package com.example.identitypetservice.repository.news;

import com.example.identitypetservice.model.news.NewsCategory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NewsCategoryRepository extends JpaRepository<NewsCategory, String> {

    // TODO: Thêm các query cho danh mục tin tức
    //       (ví dụ: findBySlug, existsBySlug, findByIsActiveTrueOrderByDisplayOrderAsc)
}
