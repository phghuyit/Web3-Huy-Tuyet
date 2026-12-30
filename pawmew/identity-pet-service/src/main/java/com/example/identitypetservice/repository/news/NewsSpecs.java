package com.example.identitypetservice.repository.news;

import com.example.identitypetservice.enums.NewsStatus;
import com.example.identitypetservice.model.news.News;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

public final class NewsSpecs {

    private NewsSpecs() {
    }

    public static Specification<News> fetchRelations() {
        return (root, query, cb) -> {
            if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                root.fetch("newsCategory", JoinType.INNER);
                root.fetch("author", JoinType.INNER);
                root.fetch("animalCategory", JoinType.LEFT);
                query.distinct(true);
            }
            return cb.conjunction();
        };
    }

    public static Specification<News> hasStatus(NewsStatus status) {
        if (status == null) {
            return (root, query, cb) -> cb.conjunction();
        }
        return (root, query, cb) -> cb.equal(root.get("status"), status);
    }

    public static Specification<News> inNewsCategory(String newsCategoryId) {
        if (newsCategoryId == null || newsCategoryId.isBlank()) {
            return (root, query, cb) -> cb.conjunction();
        }
        String id = newsCategoryId.trim();
        return (root, query, cb) -> cb.equal(root.get("newsCategory").get("id"), id);
    }

    public static Specification<News> inAnimalCategory(String animalCategoryId) {
        if (animalCategoryId == null || animalCategoryId.isBlank()) {
            return (root, query, cb) -> cb.conjunction();
        }
        String id = animalCategoryId.trim();
        return (root, query, cb) -> cb.equal(root.get("animalCategory").get("id"), id);
    }

    public static Specification<News> isFeatured(Boolean featured) {
        if (featured == null) {
            return (root, query, cb) -> cb.conjunction();
        }
        return (root, query, cb) -> cb.equal(root.get("isFeatured"), featured);
    }
}
