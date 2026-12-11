package com.example.identitypetservice.model.news;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "news_contents")
@Getter
@Setter
@NoArgsConstructor
public class NewsContent {

    @Id
    @Column(name = "news_id", length = 36)
    private String newsId;

    @NotBlank
    @Column(name = "content_html", nullable = false, columnDefinition = "text")
    private String contentHtml;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false,
            columnDefinition = "timestamp with time zone")
    @ColumnDefault("CURRENT_TIMESTAMP")
    private Instant updatedAt;

    // ==================== RELATIONSHIPS ====================

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "news_id")
    private News news;
}
