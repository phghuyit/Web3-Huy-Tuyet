package com.example.identitypetservice.model.sitter;

import com.example.identitypetservice.enums.ServiceType;
import com.example.identitypetservice.model.pet.AnimalCategory;
import jakarta.persistence.*;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "sitter_services")
@SQLDelete(sql = "UPDATE sitter_services SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("deleted_at is null")
@Getter
@Setter
@NoArgsConstructor
public class SitterService {

    @Id
    @Column(length = 36)
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sitter_id", nullable = false)
    private SitterProfile sitter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "animal_category_id", nullable = false)
    private AnimalCategory animalCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "service_type", nullable = false, length = 30)
    private ServiceType serviceType;

    @Positive
    @Column(name = "base_price", nullable = false,
            check = @CheckConstraint(constraint = "base_price > 0"))
    private Long basePrice;


    @Min(15)
    @Max(480)
    @Column(name = "duration_minutes", check = @CheckConstraint(constraint =
            "(service_type = 'BOARDING' and duration_minutes is null) or "
            + "(service_type <> 'BOARDING' and duration_minutes is not null "
            + "and duration_minutes between 15 and 480)"))
    private Integer durationMinutes;

    @Positive
    @Digits(integer = 3, fraction = 2)
    @Column(name = "max_pet_weight_kg", precision = 5, scale = 2,
            check = @CheckConstraint(constraint = "max_pet_weight_kg > 0"))
    private BigDecimal maxPetWeightKg;

    @Column(columnDefinition = "text")
    private String description;

    @Column(name = "is_active", nullable = false)
    @ColumnDefault("true")
    private Boolean isActive = true;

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

    @Column(name = "deleted_at", columnDefinition = "timestamp with time zone")
    private Instant deletedAt;
}
