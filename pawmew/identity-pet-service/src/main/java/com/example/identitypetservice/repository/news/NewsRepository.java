package com.example.identitypetservice.repository.news;

import com.example.identitypetservice.enums.NewsStatus;
import com.example.identitypetservice.model.news.News;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

public interface NewsRepository extends JpaRepository<News, String>, JpaSpecificationExecutor<News> {

    Optional<News> findBySlugAndStatus(String slug, NewsStatus status);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, String id);
}
