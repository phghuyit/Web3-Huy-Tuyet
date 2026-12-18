package com.example.identitypetservice.repository.news;

import com.example.identitypetservice.model.news.News;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NewsRepository extends JpaRepository<News, String> {

    // TODO: Thêm các query cho tin tức
    //       (ví dụ: tìm theo slug, lọc theo status / newsCategoryId / animalCategoryId, phân trang, tăng viewCount)
}
