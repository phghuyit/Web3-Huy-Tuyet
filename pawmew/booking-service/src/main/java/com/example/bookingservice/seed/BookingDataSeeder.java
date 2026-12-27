package com.example.bookingservice.seed;

import com.example.bookingservice.enums.*;
import com.example.bookingservice.model.*;
import com.example.bookingservice.model.bookingSlot.BookingSlot;
import com.example.bookingservice.repository.BookingRepository;
import com.example.bookingservice.repository.BookingSlotRepository;
import com.example.bookingservice.repository.ReviewRepository;
import com.example.bookingservice.repository.SitterScheduleRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Slf4j
@Component
@Profile("local")
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingDataSeeder implements CommandLineRunner {

    static final String CUSTOMER_HUY_ID = "11111111-1111-1111-1111-111111111101";
    static final String CUSTOMER_LINH_ID = "11111111-1111-1111-1111-111111111102";
    static final String SITTER_LAN_ID = "22222222-2222-2222-2222-222222222201";
    static final String SITTER_MINH_ID = "22222222-2222-2222-2222-222222222202";
    static final String PET_MILO_ID = "33333333-3333-3333-3333-333333333301";
    static final String PET_BONG_ID = "33333333-3333-3333-3333-333333333302";
    static final String CATEGORY_DOG_ID = "44444444-4444-4444-4444-444444444401";
    static final String SERVICE_LAN_BOARDING_ID = "55555555-5555-5555-5555-555555555501";
    static final String SERVICE_LAN_WALKING_ID = "55555555-5555-5555-5555-555555555502";
    static final String SERVICE_MINH_GROOMING_ID = "55555555-5555-5555-5555-555555555503";

    BookingRepository bookingRepository;
    SitterScheduleRepository sitterScheduleRepository;
    BookingSlotRepository bookingSlotRepository;
    ReviewRepository reviewRepository;

    @Override
    @Transactional
    public void run(String... args) {
        if (bookingRepository.count() > 0 || sitterScheduleRepository.count() > 0) {
            log.info("[SEEDER] Dữ liệu booking-service đã tồn tại — bỏ qua bước seed.");
            return;
        }

        log.info("[SEEDER] Bắt đầu nạp dữ liệu mẫu cho booking-service...");

        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        SitterSchedule lanDay0 = createSchedule(SITTER_LAN_ID, today, 0, 0);
        SitterSchedule lanDay1 = createSchedule(SITTER_LAN_ID, today.plusDays(1), 0, 1);
        SitterSchedule lanDay2 = createSchedule(SITTER_LAN_ID, today.plusDays(2), 0, 0);

        SitterSchedule minhDay0 = createSchedule(SITTER_MINH_ID, today, 0, 0);
        SitterSchedule minhDay1 = createSchedule(SITTER_MINH_ID, today.plusDays(1), 0, 0);
        SitterSchedule minhDay2 = createSchedule(SITTER_MINH_ID, today.plusDays(2), 1, 0);

        sitterScheduleRepository.saveAllAndFlush(List.of(
                lanDay0, lanDay1, lanDay2, minhDay0, minhDay1, minhDay2
        ));

        LocalDate b1Start = today.minusDays(4);
        LocalDate b1End = today.minusDays(2);
        Instant b1StartAt = b1Start.atTime(9, 0).toInstant(ZoneOffset.UTC);
        Instant b1EndAt = b1End.atTime(18, 0).toInstant(ZoneOffset.UTC);

        Booking booking1 = Booking.builder()
                .bookingCode("PM-2026-0001")
                .customerId(CUSTOMER_HUY_ID)
                .customerName("Phạm Gia Huy")
                .customerPhone("0903000001")
                .sitterId(SITTER_LAN_ID)
                .sitterName("Nguyễn Ngọc Lan")
                .sitterPhone("0902000001")
                .serviceStartAt(b1StartAt)
                .serviceEndAt(b1EndAt)
                .petCount(1)
                .totalAmount(500_000L)
                .customerNote("Milo hơi ham ăn, chia 2 bữa sáng và chiều.")
                .status(BookingStatus.COMPLETED)
                .sitterResponseDeadline(b1StartAt.minus(24, ChronoUnit.HOURS))
                .acceptedAt(b1StartAt.minus(22, ChronoUnit.HOURS))
                .paymentExpiresAt(b1StartAt.minus(12, ChronoUnit.HOURS))
                .confirmedAt(b1StartAt.minus(20, ChronoUnit.HOURS))
                .freeCancelUntil(b1StartAt.minus(6, ChronoUnit.HOURS))
                .sitterStartAt(b1StartAt)
                .sitterCompletedAt(b1EndAt)
                .isLateCancellation(false)
                .build();

        BookingDetail detail1 = BookingDetail.builder()
                .booking(booking1)
                .serviceType(ServiceType.BOARDING)
                .serviceLocation(ServiceLocation.SITTER_HOME)
                .serviceAddress("45 Lê Lợi, Phường Bến Nghé")
                .serviceDistrict("Phường Bến Nghé")
                .serviceProvince("Thành phố Hồ Chí Minh")
                .startDate(b1Start)
                .endDate(b1End)
                .serviceStartAt(b1StartAt)
                .serviceEndAt(b1EndAt)
                .units(2)
                .subtotalAmount(500_000L)
                .build();

        BookingPet pet1 = BookingPet.builder()
                .booking(booking1)
                .bookingDetail(detail1)
                .petId(PET_MILO_ID)
                .animalCategoryId(CATEGORY_DOG_ID)
                .speciesSnapshot("Chó")
                .petNameSnapshot("Milo")
                .breedSnapshot("Corgi")
                .weightKgSnapshot(new BigDecimal("12.50"))
                .vaccinationStatusSnapshot(VaccinationStatus.UP_TO_DATE)
                .medicalNotesSnapshot("Thân thiện, không dị ứng thức ăn.")
                .sitterServiceId(SERVICE_LAN_BOARDING_ID)
                .unitPrice(250_000L)
                .units(2)
                .lineAmount(500_000L)
                .build();

        detail1.getPets().add(pet1);
        booking1.getDetails().add(detail1);

        LocalDate b2Date = today.plusDays(1);
        Instant b2StartAt = b2Date.atTime(7, 30).toInstant(ZoneOffset.UTC);
        Instant b2EndAt = b2Date.atTime(8, 30).toInstant(ZoneOffset.UTC);

        Booking booking2 = Booking.builder()
                .bookingCode("PM-2026-0002")
                .customerId(CUSTOMER_HUY_ID)
                .customerName("Phạm Gia Huy")
                .customerPhone("0903000001")
                .sitterId(SITTER_LAN_ID)
                .sitterName("Nguyễn Ngọc Lan")
                .sitterPhone("0902000001")
                .serviceStartAt(b2StartAt)
                .serviceEndAt(b2EndAt)
                .petCount(1)
                .totalAmount(120_000L)
                .customerNote("Dắt bé đi dạo quanh công viên gần nhà.")
                .status(BookingStatus.CONFIRMED)
                .sitterResponseDeadline(b2StartAt.minus(12, ChronoUnit.HOURS))
                .acceptedAt(b2StartAt.minus(10, ChronoUnit.HOURS))
                .paymentExpiresAt(b2StartAt.minus(6, ChronoUnit.HOURS))
                .confirmedAt(b2StartAt.minus(9, ChronoUnit.HOURS))
                .freeCancelUntil(b2StartAt.minus(3, ChronoUnit.HOURS))
                .isLateCancellation(false)
                .build();

        BookingDetail detail2 = BookingDetail.builder()
                .booking(booking2)
                .serviceType(ServiceType.WALKING)
                .serviceLocation(ServiceLocation.CUSTOMER_HOME)
                .serviceAddress("12 Nguyễn Huệ, Phường Bến Nghé")
                .serviceDistrict("Phường Bến Nghé")
                .serviceProvince("Thành phố Hồ Chí Minh")
                .startDate(b2Date)
                .endDate(b2Date)
                .serviceStartAt(b2StartAt)
                .serviceEndAt(b2EndAt)
                .units(1)
                .subtotalAmount(120_000L)
                .build();

        BookingPet pet2 = BookingPet.builder()
                .booking(booking2)
                .bookingDetail(detail2)
                .petId(PET_MILO_ID)
                .animalCategoryId(CATEGORY_DOG_ID)
                .speciesSnapshot("Chó")
                .petNameSnapshot("Milo")
                .breedSnapshot("Corgi")
                .weightKgSnapshot(new BigDecimal("12.50"))
                .vaccinationStatusSnapshot(VaccinationStatus.UP_TO_DATE)
                .sitterServiceId(SERVICE_LAN_WALKING_ID)
                .unitPrice(120_000L)
                .units(1)
                .lineAmount(120_000L)
                .build();

        detail2.getPets().add(pet2);
        booking2.getDetails().add(detail2);

        LocalDate b3Date = today.plusDays(2);
        Instant b3StartAt = b3Date.atTime(10, 0).toInstant(ZoneOffset.UTC);
        Instant b3EndAt = b3Date.atTime(11, 30).toInstant(ZoneOffset.UTC);

        Booking booking3 = Booking.builder()
                .bookingCode("PM-2026-0003")
                .customerId(CUSTOMER_LINH_ID)
                .customerName("Võ Mỹ Linh")
                .customerPhone("0903000002")
                .sitterId(SITTER_MINH_ID)
                .sitterName("Trần Quang Minh")
                .sitterPhone("0902000002")
                .serviceStartAt(b3StartAt)
                .serviceEndAt(b3EndAt)
                .petCount(1)
                .totalAmount(300_000L)
                .customerNote("Cắt tỉa gọn quanh mắt và chân cho bé Bông.")
                .status(BookingStatus.PENDING_SITTER)
                .sitterResponseDeadline(b3StartAt.minus(12, ChronoUnit.HOURS))
                .isLateCancellation(false)
                .build();

        BookingDetail detail3 = BookingDetail.builder()
                .booking(booking3)
                .serviceType(ServiceType.GROOMING)
                .serviceLocation(ServiceLocation.SITTER_HOME)
                .serviceAddress("18 Xuân Thủy, Phường Thảo Điền")
                .serviceDistrict("Phường Thảo Điền")
                .serviceProvince("Thành phố Hồ Chí Minh")
                .startDate(b3Date)
                .endDate(b3Date)
                .serviceStartAt(b3StartAt)
                .serviceEndAt(b3EndAt)
                .units(1)
                .subtotalAmount(300_000L)
                .build();

        BookingPet pet3 = BookingPet.builder()
                .booking(booking3)
                .bookingDetail(detail3)
                .petId(PET_BONG_ID)
                .animalCategoryId(CATEGORY_DOG_ID)
                .speciesSnapshot("Chó")
                .petNameSnapshot("Bông")
                .breedSnapshot("Poodle Tiny")
                .weightKgSnapshot(new BigDecimal("4.80"))
                .vaccinationStatusSnapshot(VaccinationStatus.PARTIAL)
                .medicalNotesSnapshot("Cần uống vitamin buổi sáng sau khi ăn.")
                .sitterServiceId(SERVICE_MINH_GROOMING_ID)
                .unitPrice(300_000L)
                .units(1)
                .lineAmount(300_000L)
                .build();

        detail3.getPets().add(pet3);
        booking3.getDetails().add(detail3);

        bookingRepository.saveAllAndFlush(List.of(booking1, booking2, booking3));

        BookingSlot slot2 = BookingSlot.builder()
                .workDate(b2Date)
                .slotType(SlotType.VISIT)
                .quantity(1)
                .booking(booking2)
                .bookingDetail(detail2)
                .schedule(lanDay1)
                .build();

        BookingSlot slot3 = BookingSlot.builder()
                .workDate(b3Date)
                .slotType(SlotType.BOARDING)
                .quantity(1)
                .booking(booking3)
                .bookingDetail(detail3)
                .schedule(minhDay2)
                .build();

        bookingSlotRepository.saveAllAndFlush(List.of(slot2, slot3));

        Review review1 = Review.builder()
                .booking(booking1)
                .reviewerId(CUSTOMER_HUY_ID)
                .reviewerNameSnapshot("Phạm Gia Huy")
                .sitterId(SITTER_LAN_ID)
                .rating(5)
                .comment("Chị Lan chăm sóc Milo rất chu đáo, gửi ảnh cập nhật thường xuyên.")
                .sitterReply("Cảm ơn anh Huy và bé Milo rất ngoan ạ!")
                .sitterRepliedAt(Instant.now())
                .isHidden(false)
                .build();

        reviewRepository.saveAndFlush(review1);

        log.info("[SEEDER] Nạp dữ liệu mẫu thành công: 6 sitter schedules, 3 bookings, 2 booking slots, 1 review.");
    }

    private SitterSchedule createSchedule(String sitterId, LocalDate workDate, int boardingBooked, int visitBooked) {
        return SitterSchedule.builder()
                .sitterId(sitterId)
                .workDate(workDate)
                .boardingCapacity(3)
                .boardingBooked(boardingBooked)
                .visitCapacity(4)
                .visitBooked(visitBooked)
                .isAvailable(true)
                .build();
    }
}
