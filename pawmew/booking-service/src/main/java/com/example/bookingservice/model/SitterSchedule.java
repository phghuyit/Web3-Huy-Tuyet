package com.example.bookingservice.model;

import com.example.bookingservice.enums.ServiceLocation;
import com.example.bookingservice.enums.ServiceType;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(
        name = "sitter_schedules",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_sitter_schedules_day",
                columnNames = {"sitter_id", "work_date"}
        )
)
@SQLDelete(sql = "UPDATE sitter_schedules SET deleted_at = CURRENT_TIMESTAMP WHERE id = ? AND version = ?")
@SQLRestriction("deleted_at is null")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SitterSchedule {

    @Id
    @Column(length = 36)
    @GeneratedValue(strategy = GenerationType.UUID)
    String id;

    @Column(length = 36, nullable = false)
    String sitterId;

    @Column(nullable = false)
    LocalDate workDate;

    @Builder.Default
    @Column(nullable = false)
    Integer boardingCapacity = 0;

    @Builder.Default
    @Column(nullable = false)
    Integer boardingBooked = 0;

    @Builder.Default
    @Column(nullable = false)
    Integer visitCapacity = 0;

    @Builder.Default
    @Column(nullable = false)
    Integer visitBooked = 0;

    @Builder.Default
    @Column(nullable = false)
    Boolean isAvailable = true;

    @Builder.Default
    @Version
    @Column(nullable = false)
    Long version = 0L;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    Instant createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    Instant updatedAt;

    Instant deletedAt;

    public void reserveSlot(ServiceType type,int amount){
        if(!Boolean.TRUE.equals(this.isAvailable)){
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Lich ranh khong kha dung.");
        }
        if(type.getDefaultLocation()== ServiceLocation.SITTER_HOME){
            if(this.boardingBooked+amount>=this.boardingCapacity)
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Khong con kha nang nhan dich vu tai nha.");
            this.setBoardingBooked(this.getBoardingBooked()+amount);
        }else{
            if(this.visitBooked+amount>=this.visitCapacity)
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Khong con kha nang nhan dich vu den tan noi.");
            this.setVisitBooked(this.getVisitBooked()+amount);
        }
    }
}
