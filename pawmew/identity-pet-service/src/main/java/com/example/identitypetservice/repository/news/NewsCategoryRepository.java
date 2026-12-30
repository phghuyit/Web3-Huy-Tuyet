package com.example.identitypetservice.repository.news;

import com.example.identitypetservice.model.news.NewsCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NewsCategoryRepository extends JpaRepository<NewsCategory, String> {

    List<NewsCategory> findAllByIsActiveTrueOrderByDisplayOrderAsc();

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, String id);
}
