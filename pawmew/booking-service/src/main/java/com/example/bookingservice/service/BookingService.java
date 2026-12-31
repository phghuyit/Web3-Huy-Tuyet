package com.example.bookingservice.service;

import com.example.bookingservice.client.PaymentClient;
import com.example.bookingservice.client.PetClient;
import com.example.bookingservice.client.ServiceTokenProvider;
import com.example.bookingservice.client.SitterClient;
import com.example.bookingservice.client.UserClient;
import com.example.bookingservice.dto.client.BookingCancelledRequest;
import com.example.bookingservice.dto.client.PetClientResponse;
import com.example.bookingservice.dto.client.RefundClientResponse;
import com.example.bookingservice.dto.client.UserClientResponse;
import com.example.bookingservice.dto.client.sitter.SitterProfileClientResponse;
import com.example.bookingservice.dto.client.sitter.SitterServiceClientResponse;
import com.example.bookingservice.dto.request.booking.BookingCreationRequest;
import com.example.bookingservice.dto.response.BookingResponse;
import com.example.bookingservice.enums.BookingStatus;
import com.example.bookingservice.enums.CancelBy;
import com.example.bookingservice.enums.ServiceLocation;
import com.example.bookingservice.enums.ServiceType;
import com.example.bookingservice.enums.SlotType;
import com.example.bookingservice.enums.VaccinationStatus;
import com.example.bookingservice.exception.AppException;
import com.example.bookingservice.exception.ErrorCode;
import com.example.bookingservice.mapper.BookingMapper;
import com.example.bookingservice.model.Booking;
import com.example.bookingservice.model.BookingDetail;
import com.example.bookingservice.model.BookingPet;
import com.example.bookingservice.model.SitterSchedule;
import com.example.bookingservice.model.bookingSlot.BookingSlot;
import com.example.bookingservice.notification.AdminNotifier;
import com.example.bookingservice.repository.BookingRepository;
import com.example.bookingservice.repository.BookingSlotRepository;
import com.example.bookingservice.repository.SitterScheduleRepository;
import feign.FeignException;
import jakarta.transaction.Transactional;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingService {

    static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    BookingRepository bookingRepository;
    SitterScheduleRepository sitterScheduleRepository;
    BookingSlotRepository bookingSlotRepository;
    BookingMapper bookingMapper;
    UserClient userClient;
    PetClient petClient;
    SitterClient sitterClient;
    PaymentClient paymentClient;
    ServiceTokenProvider serviceTokenProvider;
    AdminNotifier adminNotifier;

    public BookingResponse getBookingById(String id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));
        return bookingMapper.toBookingResponse(booking);
    }

    public List<BookingResponse> getMyBookings(String customerId) {
        return bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
                .map(bookingMapper::toBookingResponse)
                .toList();
    }

    public List<BookingResponse> getSitterBookings(String sitterId) {
        return bookingRepository.findBySitterIdOrderByCreatedAtDesc(sitterId).stream()
                .map(bookingMapper::toBookingResponse)
                .toList();
    }

    @Transactional
    public BookingResponse createBooking(String customerId, BookingCreationRequest request) {
        if (customerId.equals(request.sitterId())) {
            throw new AppException(ErrorCode.BOOKING_SELF_BOOKING_NOT_ALLOWED);
        }

        Booking booking = new Booking();
        UUID rand = UUID.randomUUID();
        booking.setBookingCode(
                "BK-"
                        + DateTimeFormatter.ofPattern("ddMMyyyy").format(LocalDate.now(VN_ZONE))
                        + rand.toString().substring(0, 6)
        );
        booking.setCustomerId(customerId);
        booking.setCustomerName(request.customerName());
        booking.setCustomerPhone(request.customerPhone());

        booking.setSitterId(request.sitterId());
        UserClientResponse sitter = userClient.getUserById(request.sitterId());
        booking.setSitterName(sitter.getFullName());
        booking.setSitterPhone(sitter.getPhone());

        SitterProfileClientResponse sitterProfile = sitterClient.getSitterProfileByID(request.sitterId());

        booking.setCustomerNote(request.customerNote());

        List<BookingDetail> listDetail = new ArrayList<>();
        Instant earliestStart = null;
        Instant latestEnd = null;
        int petCount = 0;
        long totalAmount = 0L;
        List<SitterServiceClientResponse> listSitterService = sitterClient.getSitterServiceByID(sitter.getId());

        for (BookingCreationRequest.BookingDetailRequest item : request.details()) {
            Instant serviceStart = item.serviceStartAt();
            Instant serviceEnd = item.serviceEndAt();
            if (serviceStart == null || serviceEnd == null || !serviceEnd.isAfter(serviceStart)) {
                throw new AppException(ErrorCode.BOOKING_TIME_RANGE_INVALID);
            }

            if (earliestStart == null || serviceStart.isBefore(earliestStart)) {
                earliestStart = serviceStart;
            }
            if (latestEnd == null || serviceEnd.isAfter(latestEnd)) {
                latestEnd = serviceEnd;
            }

            BookingDetail detail = new BookingDetail();
            detail.setBooking(booking);
            detail.setServiceType(item.serviceType());
            ServiceLocation location = item.serviceType().getDefaultLocation();
            detail.setServiceLocation(location);

            String province = item.serviceProvince();
            String ward = item.serviceWard();
            String address = item.serviceAddress();
            if (location == ServiceLocation.SITTER_HOME) {
                if (isBlank(province)) {
                    province = sitterProfile != null && !isBlank(sitterProfile.getProvince())
                            ? sitterProfile.getProvince()
                            : "Chưa cập nhật";
                }
                if (isBlank(ward)) {
                    ward = sitterProfile != null && !isBlank(sitterProfile.getWard())
                            ? sitterProfile.getWard()
                            : "Chưa cập nhật";
                }
                if (isBlank(address)) {
                    address = ward + ", " + province;
                }
            }
            detail.setServiceAddress(address);
            detail.setServiceWard(ward);
            detail.setServiceProvince(province);
            detail.setAddressNote(item.addressNote());

            LocalDate startDate = serviceStart.atZone(VN_ZONE).toLocalDate();
            LocalDate endDate = serviceEnd.atZone(VN_ZONE).toLocalDate();
            int units;
            if (item.serviceType() == ServiceType.BOARDING) {
                if (!endDate.isAfter(startDate)) {
                    throw new AppException(ErrorCode.BOOKING_TIME_RANGE_INVALID);
                }
                units = (int) ChronoUnit.DAYS.between(startDate, endDate);
            } else {
                endDate = startDate;
                units = 1;
            }

            detail.setStartDate(startDate);
            detail.setEndDate(endDate);
            detail.setUnits(units);
            detail.setServiceStartAt(serviceStart);
            detail.setServiceEndAt(serviceEnd);

            List<BookingPet> listPets = new ArrayList<>();
            long subTotal = 0L;

            for (BookingCreationRequest.BookingPetRequest bookingPet : item.pets()) {
                petCount += 1;
                BookingPet pet = new BookingPet();
                pet.setBookingDetail(detail);

                pet.setPetId(bookingPet.petId());
                PetClientResponse petProfile = petClient.getPetById(bookingPet.petId());
                pet.setAnimalCategoryId(petProfile.getAnimalCategoryId());
                pet.setSpeciesSnapshot(petProfile.getAnimalCategoryName());
                pet.setPetNameSnapshot(petProfile.getName());
                pet.setBreedSnapshot(petProfile.getBreed());
                pet.setWeightKgSnapshot(petProfile.getWeightKg());
                pet.setVaccinationStatusSnapshot(VaccinationStatus.valueOf(petProfile.getVaccinationStatus()));
                pet.setMedicalNotesSnapshot(petProfile.getMedicalNotes());
                pet.setSpecialCareInstruction(bookingPet.specialCareInstruction());

                boolean haveService = false;
                for (SitterServiceClientResponse sitterService : listSitterService) {
                    if (sitterService.getServiceType().equals(item.serviceType().toString())
                            && sitterService.getAnimalCategoryId().equals(pet.getAnimalCategoryId())
                            && Boolean.TRUE.equals(sitterService.getIsActive())) {
                        pet.setBooking(booking);
                        pet.setSitterServiceId(sitterService.getId());
                        pet.setUnitPrice(sitterService.getBasePrice());
                        pet.setUnits(detail.getUnits());
                        long lineAmount = pet.getUnitPrice() * pet.getUnits();
                        pet.setLineAmount(lineAmount);
                        subTotal += lineAmount;
                        haveService = true;
                        break;
                    }
                }
                if (!haveService) {
                    throw new AppException(ErrorCode.BOOKING_SERVICE_UNAVAILABLE);
                }
                listPets.add(pet);
            }

            detail.setPets(listPets);
            detail.setSubtotalAmount(subTotal);
            totalAmount += subTotal;
            listDetail.add(detail);
        }

        requireOpenSchedules(request.sitterId(), listDetail);

        booking.setTotalAmount(totalAmount);
        booking.setServiceStartAt(earliestStart);
        booking.setServiceEndAt(latestEnd);
        booking.setPetCount(petCount);
        booking.setDetails(listDetail);
        booking.setStatus(BookingStatus.PENDING_SITTER);

        Instant now = Instant.now();
        long responseHours = Duration.between(now, earliestStart).toDays() <= 1 ? 3 : 12;
        Instant candidateDeadline = now.plus(responseHours, ChronoUnit.HOURS);
        booking.setSitterResponseDeadline(candidateDeadline.isAfter(earliestStart) ? earliestStart : candidateDeadline);

        bookingRepository.save(booking);
        return bookingMapper.toBookingResponse(booking);
    }

    // Kiểm tra trước để khách biết ngay; chỗ chỉ được giữ khi bảo mẫu nhận đơn (acceptBooking)
    private void requireOpenSchedules(String sitterId, List<BookingDetail> details) {
        // Nhiều dịch vụ cùng ngày trong một đơn dùng chung sức chứa nên phải cộng dồn
        Map<LocalDate, Map<SlotType, Integer>> needed = new TreeMap<>();
        for (BookingDetail detail : details) {
            for (int day = 0; day < detail.getUnits(); day++) {
                needed.computeIfAbsent(detail.getStartDate().plusDays(day), date -> new EnumMap<>(SlotType.class))
                        .merge(detail.getServiceType().getDefaultSlotType(), detail.getPets().size(), Integer::sum);
            }
        }
        needed.forEach((date, slots) -> {
            SitterSchedule schedule = sitterScheduleRepository.findBySitterIdAndWorkDate(sitterId, date);
            if (schedule == null) {
                throw new AppException(ErrorCode.SCHEDULE_MISMATCH);
            }
            slots.forEach(schedule::requireRoom);
        });
    }

    @Transactional
    public BookingResponse acceptBooking(String sitterId, String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));
        checkSitterIdWithBooking(sitterId, booking);

        Instant now = Instant.now();
        if (now.isAfter(booking.getSitterResponseDeadline())) {
            throw new AppException(ErrorCode.BOOKING_DEADLINE_EXPIRED);
        }

        List<BookingDetail> detailList = booking.getDetails();
        for (BookingDetail bookingDetail : detailList) {
            ServiceType serviceType = bookingDetail.getServiceType();
            LocalDate queryStart = bookingDetail.getStartDate();
            LocalDate queryEnd = serviceType == ServiceType.BOARDING
                    ? bookingDetail.getEndDate().minusDays(1)
                    : bookingDetail.getStartDate();
            int expectedDays = serviceType == ServiceType.BOARDING ? bookingDetail.getUnits() : 1;

            List<SitterSchedule> scheduleList = sitterScheduleRepository
                    .findForUpdateBySitterIdAndWorkDateBetweenOrderByWorkDateAsc(
                            booking.getSitterId(),
                            queryStart,
                            queryEnd
                    );

            if (expectedDays != scheduleList.size()) {
                throw new AppException(ErrorCode.SCHEDULE_MISMATCH);
            }

            List<BookingSlot> bookingSlotList = new ArrayList<>();
            int quantity = bookingDetail.getPets().size();
            for (SitterSchedule sitterSchedule : scheduleList) {
                sitterSchedule.reserveSlot(serviceType, quantity);
                BookingSlot bookingSlot = BookingSlot.builder()
                        .booking(booking)
                        .bookingDetail(bookingDetail)
                        .schedule(sitterSchedule)
                        .slotType(serviceType.getDefaultSlotType())
                        .quantity(quantity)
                        .workDate(sitterSchedule.getWorkDate())
                        .build();
                bookingSlotList.add(bookingSlot);
            }
            bookingSlotRepository.saveAll(bookingSlotList);
            sitterScheduleRepository.saveAll(scheduleList);
        }

        booking.setAcceptedAt(now);
        long paymentHours = Duration.between(now, booking.getServiceStartAt()).toDays() <= 1 ? 3 : 12;
        Instant candidatePaymentExpiry = now.plus(paymentHours, ChronoUnit.HOURS);
        booking.setPaymentExpiresAt(
                candidatePaymentExpiry.isAfter(booking.getServiceStartAt())
                        ? booking.getServiceStartAt()
                        : candidatePaymentExpiry
        );
        booking.setStatus(BookingStatus.AWAITING_PAYMENT);
        bookingRepository.save(booking);
        return bookingMapper.toBookingResponse(booking);
    }

    @Transactional
    public BookingResponse rejectBooking(String sitterId, String bookingId, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));
        checkSitterIdWithBooking(sitterId, booking);

        booking.setStatus(BookingStatus.REJECTED);
        booking.setRejectedAt(Instant.now());
        if (!isBlank(reason)) {
            booking.setCancelReason(reason);
        }
        bookingRepository.save(booking);
        return bookingMapper.toBookingResponse(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(
            String actorId, String bookingId, CancelBy cancelBy, String reason, String refundBankInfo
    ) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        if (cancelBy == CancelBy.CUSTOMER && !actorId.equals(booking.getCustomerId())) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }
        if (cancelBy == CancelBy.SITTER && !actorId.equals(booking.getSitterId())) {
            throw new AppException(ErrorCode.BOOKING_SITTER_FORBIDDEN);
        }

        BookingStatus status = booking.getStatus();
        boolean cancellable = status == BookingStatus.PENDING_SITTER
                || status == BookingStatus.AWAITING_PAYMENT
                || status == BookingStatus.CONFIRMED
                || (status == BookingStatus.IN_PROGRESS && cancelBy == CancelBy.ADMIN);
        if (!cancellable) {
            throw new AppException(ErrorCode.BOOKING_CANCEL_NOT_ALLOWED);
        }

        Instant now = Instant.now();
        if (status == BookingStatus.CONFIRMED && booking.getFreeCancelUntil() != null) {
            booking.setIsLateCancellation(now.isAfter(booking.getFreeCancelUntil()));
        }

        releaseSlots(bookingId);

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setCancelledAt(now);
        booking.setCancelledBy(cancelBy);
        if (!isBlank(reason)) {
            booking.setCancelReason(reason);
        }
        bookingRepository.saveAndFlush(booking);
        // CONFIRMED nghĩa là khách đã trả tiền; admin tự hủy thì trang quản trị quyết toán luôn nên không cần báo
        if (status == BookingStatus.CONFIRMED && cancelBy != CancelBy.ADMIN) {
            // Gọi sau cùng: không tạo được phiếu hoàn thì ném lỗi và đơn vẫn giữ nguyên, khách bấm hủy lại được
            RefundClientResponse refund = requestRefund(booking, cancelBy, refundBankInfo);
            notifyAdmins(booking, "BOOKING_CANCELLED_PAID", "Đơn đã thanh toán bị hủy", now,
                    (cancelBy == CancelBy.CUSTOMER ? "Khách" : "Bảo mẫu") + " vừa hủy đơn " + booking.getBookingCode()
                            + (refund != null
                            ? ". Phiếu hoàn " + String.format(Locale.of("vi", "VN"), "%,dđ", refund.amount()) + " đang chờ xử lý."
                            : ". Không thấy giao dịch thanh toán nào của đơn này, hãy kiểm tra lại."));
        }
        return bookingMapper.toBookingResponse(booking);
    }

    private RefundClientResponse requestRefund(Booking booking, CancelBy cancelBy, String refundBankInfo) {
        boolean late = Boolean.TRUE.equals(booking.getIsLateCancellation());
        String settlementType = cancelBy == CancelBy.SITTER
                ? (late ? "SITTER_CANCEL_LATE" : "SITTER_CANCEL")
                : (late ? "CUSTOMER_CANCEL_LATE" : "CUSTOMER_CANCEL_FREE");
        try {
            return paymentClient.refundCancelledBooking(
                    serviceTokenProvider.bearerToken(),
                    booking.getId(),
                    new BookingCancelledRequest(settlementType, refundBankInfo)
            ).getResult();
        } catch (FeignException ex) {
            log.error("Failed to create refund for cancelled booking {}", booking.getId(), ex);
            throw new AppException(ErrorCode.BOOKING_REFUND_UNAVAILABLE);
        }
    }

    @Transactional
    public BookingResponse confirmBooking(String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        // VNPay có thể gửi lại kết quả nên đơn đã xác nhận rồi vẫn trả về thành công
        if (booking.getStatus() == BookingStatus.CONFIRMED
                || booking.getStatus() == BookingStatus.IN_PROGRESS
                || booking.getStatus() == BookingStatus.COMPLETED) {
            return bookingMapper.toBookingResponse(booking);
        }
        if (booking.getStatus() != BookingStatus.AWAITING_PAYMENT) {
            throw new AppException(ErrorCode.BOOKING_STATUS_INVALID);
        }

        Instant now = Instant.now();
        Instant start = booking.getServiceStartAt();
        Instant twentyFourHoursBefore = start.minus(24, ChronoUnit.HOURS);
        Instant thirtyMinutesAfterNow = now.plus(30, ChronoUnit.MINUTES);
        Instant latestFreeCancel = twentyFourHoursBefore.isAfter(thirtyMinutesAfterNow)
                ? twentyFourHoursBefore
                : thirtyMinutesAfterNow;
        Instant freeCancelUntil = latestFreeCancel.isAfter(start) ? start : latestFreeCancel;

        booking.setStatus(BookingStatus.CONFIRMED);
        booking.setConfirmedAt(now);
        booking.setFreeCancelUntil(freeCancelUntil);
        bookingRepository.save(booking);
        return bookingMapper.toBookingResponse(booking);
    }

    @Transactional
    public BookingResponse startBooking(String sitterId, String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));
        if (!sitterId.equals(booking.getSitterId())) {
            throw new AppException(ErrorCode.BOOKING_SITTER_FORBIDDEN);
        }
        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new AppException(ErrorCode.BOOKING_STATUS_INVALID);
        }

        booking.setStatus(BookingStatus.IN_PROGRESS);
        booking.setSitterStartAt(Instant.now());
        bookingRepository.save(booking);
        return bookingMapper.toBookingResponse(booking);
    }

    @Transactional
    public BookingResponse completeBooking(String sitterId, String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));
        if (!sitterId.equals(booking.getSitterId())) {
            throw new AppException(ErrorCode.BOOKING_SITTER_FORBIDDEN);
        }
        if (booking.getStatus() != BookingStatus.IN_PROGRESS) {
            throw new AppException(ErrorCode.BOOKING_STATUS_INVALID);
        }

        booking.setStatus(BookingStatus.COMPLETED);
        booking.setSitterCompletedAt(Instant.now());
        bookingRepository.save(booking);
        notifyAdmins(booking, "BOOKING_COMPLETED", "Đơn chờ quyết toán", booking.getSitterCompletedAt(),
                "Bảo mẫu đã hoàn thành đơn " + booking.getBookingCode() + ". Hãy quyết toán tiền cho bảo mẫu.");
        return bookingMapper.toBookingResponse(booking);
    }

    public List<BookingResponse> getAllBookingsForAdmin(BookingStatus status) {
        List<Booking> bookings = status != null
                ? bookingRepository.findByStatusOrderByCreatedAtDesc(status)
                : bookingRepository.findAllByOrderByCreatedAtDesc();
        return bookings.stream()
                .map(bookingMapper::toBookingResponse)
                .toList();
    }

    @Transactional
    public BookingResponse updateStatusByAdmin(String bookingId, BookingStatus targetStatus, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOKING_NOT_FOUND));

        Instant now = Instant.now();
        Instant start = booking.getServiceStartAt();
        switch (targetStatus) {
            case PENDING_SITTER -> {
                booking.setAcceptedAt(null);
                booking.setPaymentExpiresAt(null);
                booking.setRejectedAt(null);
                booking.setExpiredAt(null);
                if (booking.getSitterResponseDeadline() == null || booking.getSitterResponseDeadline().isAfter(start)) {
                    Instant candidate = now.plus(24, ChronoUnit.HOURS);
                    booking.setSitterResponseDeadline(candidate.isAfter(start) ? start : candidate);
                }
            }
            case AWAITING_PAYMENT -> {
                if (booking.getAcceptedAt() == null) {
                    booking.setAcceptedAt(now);
                }
                if (booking.getPaymentExpiresAt() == null || booking.getPaymentExpiresAt().isAfter(start)) {
                    Instant candidate = now.plus(12, ChronoUnit.HOURS);
                    booking.setPaymentExpiresAt(candidate.isAfter(start) ? start : candidate);
                }
                booking.setRejectedAt(null);
                booking.setExpiredAt(null);
            }
            case CONFIRMED -> {
                ensureConfirmedTimestamps(booking, now, start);
                booking.setSitterStartAt(null);
            }
            case IN_PROGRESS -> {
                ensureConfirmedTimestamps(booking, now, start);
                if (booking.getSitterStartAt() == null) {
                    booking.setSitterStartAt(now);
                }
                booking.setSitterCompletedAt(null);
            }
            case COMPLETED -> {
                ensureConfirmedTimestamps(booking, now, start);
                if (booking.getSitterStartAt() == null) {
                    booking.setSitterStartAt(now);
                }
                booking.setSitterCompletedAt(now);
            }
            case REJECTED -> {
                releaseSlots(bookingId);
                booking.setRejectedAt(now);
                booking.setCancelReason(reason.trim());
            }
            case EXPIRED -> {
                releaseSlots(bookingId);
                booking.setExpiredAt(now);
            }
            case CANCELLED -> {
                releaseSlots(bookingId);
                booking.setCancelledAt(now);
                booking.setCancelledBy(CancelBy.ADMIN);
                booking.setCancelReason(reason.trim());
            }
        }

        booking.setStatus(targetStatus);
        bookingRepository.save(booking);
        return bookingMapper.toBookingResponse(booking);
    }

    private void notifyAdmins(Booking booking, String type, String title, Instant at, String content) {
        adminNotifier.send("booking:" + booking.getId() + ":" + type + ":" + at.toEpochMilli(),
                type, title, content, "BOOKING", booking.getId());
    }

    private void ensureConfirmedTimestamps(Booking booking, Instant now, Instant start) {
        if (booking.getConfirmedAt() == null) {
            booking.setConfirmedAt(now);
        }
        if (booking.getFreeCancelUntil() == null || booking.getFreeCancelUntil().isAfter(start)) {
            Instant twentyFourHoursBefore = start.minus(24, ChronoUnit.HOURS);
            Instant thirtyMinutesAfterNow = now.plus(30, ChronoUnit.MINUTES);
            Instant latestFreeCancel = twentyFourHoursBefore.isAfter(thirtyMinutesAfterNow)
                    ? twentyFourHoursBefore
                    : thirtyMinutesAfterNow;
            booking.setFreeCancelUntil(latestFreeCancel.isAfter(start) ? start : latestFreeCancel);
        }
    }

    private void releaseSlots(String bookingId) {
        List<BookingSlot> slots = bookingSlotRepository.findByBookingId(bookingId);
        if (slots.isEmpty()) {
            return;
        }
        List<SitterSchedule> schedulesToSave = new ArrayList<>();
        for (BookingSlot slot : slots) {
            SitterSchedule schedule = slot.getSchedule();
            schedule.releaseSlot(slot.getSlotType(), slot.getQuantity());
            schedulesToSave.add(schedule);
        }
        sitterScheduleRepository.saveAll(schedulesToSave);
        bookingSlotRepository.deleteByBookingId(bookingId);
    }

    private void checkSitterIdWithBooking(String sitterId, Booking booking) {
        if (!sitterId.equals(booking.getSitterId())) {
            throw new AppException(ErrorCode.BOOKING_SITTER_FORBIDDEN);
        }
        if (booking.getStatus() != BookingStatus.PENDING_SITTER) {
            throw new AppException(ErrorCode.BOOKING_STATUS_INVALID);
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
