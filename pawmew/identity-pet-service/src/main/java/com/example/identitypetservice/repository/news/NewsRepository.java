package com.example.identitypetservice.repository.news;

import com.example.identitypetservice.model.news.News;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NewsRepository extends JpaRepository<News, String> {

}
