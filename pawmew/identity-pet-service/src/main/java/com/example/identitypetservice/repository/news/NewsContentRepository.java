package com.example.identitypetservice.repository.news;

import com.example.identitypetservice.model.news.NewsContent;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NewsContentRepository extends JpaRepository<NewsContent, String> {

    // TODO: Thêm query nếu cần thao tác trực tiếp với nội dung HTML theo newsId
}
