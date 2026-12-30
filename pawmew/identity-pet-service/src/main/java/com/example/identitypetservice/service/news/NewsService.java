package com.example.identitypetservice.service.news;

import com.example.identitypetservice.dto.request.news.NewsCreateRequest;
import com.example.identitypetservice.dto.request.news.NewsUpdateRequest;
import com.example.identitypetservice.dto.response.news.NewsDetailResponse;
import com.example.identitypetservice.dto.response.news.NewsResponse;
import com.example.identitypetservice.enums.NewsStatus;
import com.example.identitypetservice.exception.AppException;
import com.example.identitypetservice.exception.ErrorCode;
import com.example.identitypetservice.mapper.news.NewsMapper;
import com.example.identitypetservice.model.news.News;
import com.example.identitypetservice.model.news.NewsCategory;
import com.example.identitypetservice.model.news.NewsContent;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.news.NewsCategoryRepository;
import com.example.identitypetservice.repository.news.NewsRepository;
import com.example.identitypetservice.repository.news.NewsSpecs;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
import com.example.identitypetservice.repository.user.UserRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NewsService {

    NewsRepository newsRepository;
    NewsCategoryRepository newsCategoryRepository;
    AnimalCategoryRepository animalCategoryRepository;
    UserRepository userRepository;
    NewsMapper newsMapper;

    public List<NewsResponse> getPublished(String newsCategoryId, String animalCategoryId, Boolean featured) {
        Specification<News> spec = Specification.allOf(
                NewsSpecs.fetchRelations(),
                NewsSpecs.hasStatus(NewsStatus.PUBLISHED),
                NewsSpecs.inNewsCategory(newsCategoryId),
                NewsSpecs.inAnimalCategory(animalCategoryId),
                NewsSpecs.isFeatured(featured)
        );
        Sort sort = Sort.by(
                Sort.Order.desc("publishedAt"),
                Sort.Order.desc("createdAt")
        );
        return newsMapper.toResponseList(newsRepository.findAll(spec, sort));
    }

    @Transactional
    public NewsDetailResponse getPublishedBySlug(String slug) {
        News news = newsRepository.findBySlugAndStatus(slug, NewsStatus.PUBLISHED)
                .orElseThrow(() -> new AppException(ErrorCode.NEWS_NOT_FOUND));
        news.setViewCount(news.getViewCount() + 1);
        newsRepository.save(news);
        return newsMapper.toDetailResponse(news);
    }

    public List<NewsResponse> getAllForAdmin(NewsStatus status) {
        Specification<News> spec = Specification.allOf(
                NewsSpecs.fetchRelations(),
                NewsSpecs.hasStatus(status)
        );
        Sort sort = Sort.by(
                Sort.Order.desc("updatedAt"),
                Sort.Order.desc("createdAt")
        );
        return newsMapper.toResponseList(newsRepository.findAll(spec, sort));
    }

    public NewsDetailResponse getDetailForAdmin(String id) {
        return newsMapper.toDetailResponse(findNews(id));
    }

    @Transactional
    public NewsDetailResponse create(String authorId, NewsCreateRequest request) {
        if (newsRepository.existsBySlug(request.getSlug())) {
            throw new AppException(ErrorCode.NEWS_SLUG_EXISTED);
        }
        NewsCategory newsCategory = findNewsCategory(request.getNewsCategoryId());
        AnimalCategory animalCategory = null;
        if (!isBlank(request.getAnimalCategoryId())) {
            animalCategory = findAnimalCategory(request.getAnimalCategoryId());
        }
        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        NewsStatus status = request.getStatus() != null ? request.getStatus() : NewsStatus.DRAFT;
        if (status == NewsStatus.PUBLISHED && isBlank(request.getContentHtml())) {
            throw new AppException(ErrorCode.INVALID_INPUT);
        }

        News news = newsMapper.toEntity(request);
        news.setNewsCategory(newsCategory);
        news.setAnimalCategory(animalCategory);
        news.setAuthor(author);
        news.setStatus(status);
        if (status == NewsStatus.PUBLISHED) {
            news.setPublishedAt(Instant.now());
        }
        if (!isBlank(request.getContentHtml())) {
            NewsContent content = new NewsContent();
            content.setContentHtml(request.getContentHtml());
            content.setNews(news);
            news.setContent(content);
        }

        return newsMapper.toDetailResponse(newsRepository.saveAndFlush(news));
    }

    @Transactional
    public NewsDetailResponse update(String id, NewsUpdateRequest request) {
        News news = findNews(id);
        if (!isBlank(request.getSlug()) && newsRepository.existsBySlugAndIdNot(request.getSlug(), id)) {
            throw new AppException(ErrorCode.NEWS_SLUG_EXISTED);
        }

        newsMapper.updateEntity(news, request);

        if (!isBlank(request.getNewsCategoryId())) {
            news.setNewsCategory(findNewsCategory(request.getNewsCategoryId()));
        }
        if (request.getAnimalCategoryId() != null) {
            news.setAnimalCategory(
                    isBlank(request.getAnimalCategoryId()) ? null : findAnimalCategory(request.getAnimalCategoryId())
            );
        }
        if (request.getContentHtml() != null && !isBlank(request.getContentHtml())) {
            NewsContent content = news.getContent();
            if (content == null) {
                content = new NewsContent();
                content.setNews(news);
                news.setContent(content);
            }
            content.setContentHtml(request.getContentHtml());
        }
        if (news.getStatus() == NewsStatus.PUBLISHED) {
            if (news.getContent() == null || isBlank(news.getContent().getContentHtml())) {
                throw new AppException(ErrorCode.INVALID_INPUT);
            }
            if (news.getPublishedAt() == null) {
                news.setPublishedAt(Instant.now());
            }
        }

        return newsMapper.toDetailResponse(newsRepository.saveAndFlush(news));
    }

    @Transactional
    public void delete(String id) {
        newsRepository.delete(findNews(id));
    }

    private News findNews(String id) {
        return newsRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.NEWS_NOT_FOUND));
    }

    private NewsCategory findNewsCategory(String id) {
        return newsCategoryRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.NEWS_CATEGORY_NOT_FOUND));
    }

    private AnimalCategory findAnimalCategory(String id) {
        return animalCategoryRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ANIMAL_CATEGORY_NOT_FOUND));
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
