package com.example.identitypetservice.model.sitter;

import com.example.identitypetservice.enums.KycStatus;
import com.example.identitypetservice.model.user.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "sitter_profiles", indexes = {
        @Index(columnList = "province, district")
})
@Getter
@Setter
@NoArgsConstructor
public class SitterProfile {

    @Id
    @Column(name = "user_id", length = 36)
    private String userId;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(columnDefinition = "text")
    private String bio;

    @Column(columnDefinition = "text")
    private String certifications;

    @PositiveOrZero
    @Column(name = "experience_years", nullable = false,
            check = @CheckConstraint(constraint = "experience_years >= 0"))
    @ColumnDefault("0")
    private Integer experienceYears = 0;

    @Column(length = 100)
    private String province;

    @Column(length = 100)
    private String district;

    @Column(name = "address_detail", length = 300)
    private String addressDetail;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "facility_photo_urls", columnDefinition = "jsonb")
    private List<String> facilityPhotoUrls = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "kyc_document_urls", columnDefinition = "jsonb")
    private List<String> kycDocumentUrls = new ArrayList<>();

    @Column(name = "bank_name", length = 100)
    private String bankName;

    @Column(name = "bank_account_no", length = 50)
    private String bankAccountNo;

    @Column(name = "bank_account_holder", length = 150)
    private String bankAccountHolder;

    @Enumerated(EnumType.STRING)
    @Column(name = "kyc_status", nullable = false, length = 20)
    @ColumnDefault("'DRAFT'")
    private KycStatus kycStatus = KycStatus.DRAFT;

    @Column(name = "kyc_submitted_at", columnDefinition = "timestamp with time zone")
    private Instant kycSubmittedAt;

    @Column(name = "kyc_reviewed_at", columnDefinition = "timestamp with time zone")
    private Instant kycReviewedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "kyc_reviewed_by")
    private User kycReviewedBy;

    @Column(name = "kyc_reject_reason", columnDefinition = "text")
    private String kycRejectReason;

    @Column(name = "is_accepting_bookings", nullable = false)
    @ColumnDefault("true")
    private Boolean isAcceptingBookings = true;

    @PositiveOrZero
    @Column(name = "rating_sum", nullable = false)
    @ColumnDefault("0")
    private Long ratingSum = 0L;

    @PositiveOrZero
    @Column(name = "rating_count", nullable = false)
    @ColumnDefault("0")
    private Integer ratingCount = 0;

    @DecimalMin("0.00")
    @DecimalMax("5.00")
    @Column(nullable = false, precision = 3, scale = 2,
            check = @CheckConstraint(constraint = "rating between 0 and 5"))
    @ColumnDefault("0")
    private BigDecimal rating = new BigDecimal("0.00");

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false,
            columnDefinition = "timestamp with time zone")
    @ColumnDefault("CURRENT_TIMESTAMP")
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false,
            columnDefinition = "timestamp with time zone")
    @ColumnDefault("CURRENT_TIMESTAMP")
    private Instant updatedAt;
}
