package com.example.bookingservice.model;

import com.example.bookingservice.enums.ServiceType;
import com.example.bookingservice.enums.SlotType;
import com.example.bookingservice.exception.AppException;
import com.example.bookingservice.exception.ErrorCode;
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
// Mỗi bảo mẫu một dòng cho một ngày (không tính dòng đã xóa): xem uq_sitter_schedules_day trong V6
@Table(name = "sitter_schedules")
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

    @Version
    @Column(nullable = false)
    Long version;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    Instant createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    Instant updatedAt;

    Instant deletedAt;

    // Báo lỗi nếu ngày này không nhận thêm được amount bé
    public void requireRoom(SlotType slotType, int amount) {
        if (!Boolean.TRUE.equals(this.isAvailable)) {
            throw new AppException(ErrorCode.SCHEDULE_UNAVAILABLE);
        }
        if (slotType == SlotType.BOARDING) {
            if (this.boardingBooked + amount > this.boardingCapacity) {
                throw new AppException(ErrorCode.SCHEDULE_BOARDING_FULL);
            }
        } else if (this.visitBooked + amount > this.visitCapacity) {
            throw new AppException(ErrorCode.SCHEDULE_VISIT_FULL);
        }
    }

    public void reserveSlot(ServiceType type, int amount) {
        requireRoom(type.getDefaultSlotType(), amount);
        if (type.getDefaultSlotType() == SlotType.BOARDING) {
            this.setBoardingBooked(this.getBoardingBooked() + amount);
        } else {
            this.setVisitBooked(this.getVisitBooked() + amount);
        }
    }

    public void releaseSlot(SlotType slotType, int amount) {
        if (slotType == SlotType.BOARDING) {
            this.boardingBooked = Math.max(0, this.boardingBooked - amount);
        } else {
            this.visitBooked = Math.max(0, this.visitBooked - amount);
        }
    }
}
