package com.example.identitypetservice.seed;

import com.example.identitypetservice.enums.*;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.model.pet.Pet;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.model.sitter.SitterService;
import com.example.identitypetservice.repository.pet.*;
import com.example.identitypetservice.repository.news.*;
import com.example.identitypetservice.repository.sitter.*;
import com.example.identitypetservice.repository.user.*;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Component
@Profile("local")
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class IdentityDataSeeder implements CommandLineRunner {

    UserRepository userRepository;
    AnimalCategoryRepository animalCategoryRepository;
    PetRepository petRepository;
    SitterProfileRepository sitterProfileRepository;
    SitterServiceRepository sitterServiceRepository;

    PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("[SEEDER] Dữ liệu users đã tồn tại trong pawmew_identity_db — bỏ qua bước seed.");
            return;
        }

        log.info("[SEEDER] Bắt đầu nạp dữ liệu mẫu cho identity-pet-service...");

        // 1. Lấy các Animal Categories đã được Flyway V1__init.sql nạp sẵn (hoặc tạo mới nếu chưa có)
        Map<String, AnimalCategory> categoriesBySlug = animalCategoryRepository.findAll().stream()
                .collect(Collectors.toMap(AnimalCategory::getSlug, Function.identity(), (a, b) -> a));

        AnimalCategory dog = getOrCreateCategory(categoriesBySlug, "Chó", "cho",
                "https://cdn.pawmew.vn/icons/dog.png", "Các giống chó cảnh và chó gia đình", 1);
        AnimalCategory cat = getOrCreateCategory(categoriesBySlug, "Mèo", "meo",
                "https://cdn.pawmew.vn/icons/cat.png", "Các giống mèo trong nhà", 2);
        getOrCreateCategory(categoriesBySlug, "Chim cảnh", "chim-canh",
                "https://cdn.pawmew.vn/icons/bird.png", "Vẹt, yến phụng và các loài chim cảnh", 3);
        getOrCreateCategory(categoriesBySlug, "Hamster", "hamster",
                "https://cdn.pawmew.vn/icons/hamster.png", "Chuột Hamster và thú nhỏ", 4);

        // 2. Seed Users (Mật khẩu chung cho tất cả tài khoản demo: 123456)
        String demoPasswordHash = passwordEncoder.encode("123456");

        User admin = createUser("admin@pawmew.vn", demoPasswordHash, "Quản Trị Viên PawMew",
                "0901000001", UserRole.ADMIN);
        User sitterLan = createUser("sitter.lan@pawmew.vn", demoPasswordHash, "Nguyễn Ngọc Lan",
                "0902000001", UserRole.PET_SITTER);
        User sitterMinh = createUser("sitter.minh@pawmew.vn", demoPasswordHash, "Trần Quang Minh",
                "0902000002", UserRole.PET_SITTER);
        User sitterHoa = createUser("sitter.hoa@pawmew.vn", demoPasswordHash, "Lê Thanh Hoa",
                "0902000003", UserRole.PET_SITTER);
        User customerHuy = createUser("customer.huy@pawmew.vn", demoPasswordHash, "Phạm Gia Huy",
                "0903000001", UserRole.CUSTOMER);
        User customerLinh = createUser("customer.linh@pawmew.vn", demoPasswordHash, "Võ Mỹ Linh",
                "0903000002", UserRole.CUSTOMER);

        userRepository.saveAllAndFlush(List.of(admin, sitterLan, sitterMinh, sitterHoa, customerHuy, customerLinh));

        // 3. Seed Sitter Profiles
        Instant now = Instant.now();

        SitterProfile profileLan = new SitterProfile();
        profileLan.setUser(sitterLan);
        profileLan.setBio("Yêu động vật, có 4 năm kinh nghiệm chăm sóc chó mèo và từng làm trợ lý phòng khám thú y.");
        profileLan.setCertifications("Chứng chỉ Sơ cứu Thú cưng Cơ bản (2023)");
        profileLan.setExperienceYears(4);
        profileLan.setProvince("Thành phố Hồ Chí Minh");
        profileLan.setDistrict("Phường Bến Nghé");
        profileLan.setAddressDetail("45 Lê Lợi, Phường Bến Nghé");
        profileLan.setFacilityPhotoUrls(List.of("https://cdn.pawmew.vn/facility/lan-1.jpg"));
        profileLan.setKycDocumentUrls(List.of("https://cdn.pawmew.vn/kyc/lan-cccd.jpg"));
        profileLan.setBankName("Vietcombank");
        profileLan.setBankAccountNo("0071001234567");
        profileLan.setBankAccountHolder("NGUYEN NGOC LAN");
        profileLan.setKycStatus(KycStatus.VERIFIED);
        profileLan.setKycSubmittedAt(now.minus(10, ChronoUnit.DAYS));
        profileLan.setKycReviewedAt(now.minus(9, ChronoUnit.DAYS));
        profileLan.setKycReviewedBy(admin);
        profileLan.setIsAcceptingBookings(true);
        profileLan.setRatingSum(97L);
        profileLan.setRatingCount(20);
        profileLan.setRating(new BigDecimal("4.85"));

        SitterProfile profileMinh = new SitterProfile();
        profileMinh.setUser(sitterMinh);
        profileMinh.setBio("Chuyên dắt chó đi dạo và tắm vệ sinh cho các giống chó năng động (Corgi, Husky, Golden).");
        profileMinh.setCertifications("Chứng chỉ Grooming Chuyên nghiệp");
        profileMinh.setExperienceYears(3);
        profileMinh.setProvince("Thành phố Hồ Chí Minh");
        profileMinh.setDistrict("Phường Thảo Điền");
        profileMinh.setAddressDetail("18 Xuân Thủy, Phường Thảo Điền");
        profileMinh.setFacilityPhotoUrls(List.of("https://cdn.pawmew.vn/facility/minh-1.jpg"));
        profileMinh.setKycDocumentUrls(List.of("https://cdn.pawmew.vn/kyc/minh-cccd.jpg"));
        profileMinh.setBankName("Techcombank");
        profileMinh.setBankAccountNo("190366778899");
        profileMinh.setBankAccountHolder("TRAN QUANG MINH");
        profileMinh.setKycStatus(KycStatus.VERIFIED);
        profileMinh.setKycSubmittedAt(now.minus(7, ChronoUnit.DAYS));
        profileMinh.setKycReviewedAt(now.minus(6, ChronoUnit.DAYS));
        profileMinh.setKycReviewedBy(admin);
        profileMinh.setIsAcceptingBookings(true);
        profileMinh.setRatingSum(47L);
        profileMinh.setRatingCount(10);
        profileMinh.setRating(new BigDecimal("4.70"));

        SitterProfile profileHoa = new SitterProfile();
        profileHoa.setUser(sitterHoa);
        profileHoa.setBio("Sinh viên năm cuối ngành Thú y, nhận chăm mèo tại nhà cuối tuần.");
        profileHoa.setExperienceYears(1);
        profileHoa.setProvince("Thành phố Hồ Chí Minh");
        profileHoa.setDistrict("Phường 12");
        profileHoa.setAddressDetail("210 Đường 3/2, Phường 12");
        profileHoa.setKycDocumentUrls(List.of("https://cdn.pawmew.vn/kyc/hoa-cccd.jpg"));
        profileHoa.setKycStatus(KycStatus.PENDING);
        profileHoa.setKycSubmittedAt(now.minus(1, ChronoUnit.DAYS));
        profileHoa.setIsAcceptingBookings(false);

        sitterProfileRepository.saveAllAndFlush(List.of(profileLan, profileMinh, profileHoa));

        // 4. Seed Sitter Services
        List<SitterService> services = List.of(
                createSitterService(profileLan, dog, ServiceType.BOARDING, 250_000L, null,
                        new BigDecimal("25.00"), "Lưu trú qua đêm tại nhà có sân chơi, 2 bữa ăn/ngày."),
                createSitterService(profileLan, dog, ServiceType.WALKING, 120_000L, 60,
                        new BigDecimal("20.00"), "Dắt chó đi dạo công viên 60 phút, gửi ảnh cập nhật."),
                createSitterService(profileLan, cat, ServiceType.BOARDING, 200_000L, null,
                        new BigDecimal("10.00"), "Phòng máy lạnh riêng cho mèo, dọn cát 2 lần/ngày."),
                createSitterService(profileMinh, dog, ServiceType.BOARDING, 280_000L, null,
                        new BigDecimal("35.00"), "Nhận chó size vừa và lớn, có sân vườn rộng."),
                createSitterService(profileMinh, dog, ServiceType.GROOMING, 300_000L, 90,
                        new BigDecimal("30.00"), "Tắm, sấy, cắt móng và vệ sinh tai trọn gói 90 phút."),
                createSitterService(profileMinh, cat, ServiceType.DROP_IN, 150_000L, 45,
                        new BigDecimal("10.00"), "Ghé nhà cho ăn, thay nước, dọn cát và chơi cùng mèo 45 phút.")
        );
        sitterServiceRepository.saveAllAndFlush(services);

        // 5. Seed Pets
        List<Pet> pets = List.of(
                createPet(customerHuy, dog, "Milo", "Corgi", PetGender.MALE, true,
                        LocalDate.of(2023, 5, 15), new BigDecimal("12.50"),
                        VaccinationStatus.UP_TO_DATE, "Thân thiện, hơi ham ăn, không dị ứng thức ăn."),
                createPet(customerHuy, cat, "Mochi", "Anh lông ngắn (ALN)", PetGender.FEMALE, true,
                        LocalDate.of(2024, 2, 10), new BigDecimal("4.20"),
                        VaccinationStatus.UP_TO_DATE, "Nhát người lạ lúc đầu, thích ăn pate cá ngừ."),
                createPet(customerLinh, dog, "Bông", "Poodle Tiny", PetGender.FEMALE, false,
                        LocalDate.of(2024, 8, 20), new BigDecimal("4.80"),
                        VaccinationStatus.PARTIAL, "Cần uống vitamin buổi sáng sau khi ăn.")
        );
        petRepository.saveAllAndFlush(pets);

        log.info("[SEEDER] Nạp dữ liệu mẫu thành công: 4 danh mục, 6 users, 3 sitter profiles, 6 dịch vụ, 3 thú cưng.");
    }

    private AnimalCategory getOrCreateCategory(
            Map<String, AnimalCategory> existing, String name, String slug,
            String iconUrl, String description, int order) {
        if (existing.containsKey(slug)) {
            return existing.get(slug);
        }
        AnimalCategory c = new AnimalCategory();
        c.setName(name);
        c.setSlug(slug);
        c.setIconUrl(iconUrl);
        c.setDescription(description);
        c.setDisplayOrder(order);
        c.setIsActive(true);
        return animalCategoryRepository.saveAndFlush(c);
    }

    private User createUser(String email, String passwordHash, String fullName, String phone, UserRole role) {
        User u = new User();
        u.setEmail(email);
        u.setPasswordHash(passwordHash);
        u.setFullName(fullName);
        u.setPhone(phone);
        u.setRole(role);
        u.setStatus(UserStatus.ACTIVE);
        return u;
    }

    private SitterService createSitterService(
            SitterProfile sitter, AnimalCategory category, ServiceType type,
            Long basePrice, Integer durationMinutes, BigDecimal maxWeightKg, String description) {
        SitterService s = new SitterService();
        s.setSitter(sitter);
        s.setAnimalCategory(category);
        s.setServiceType(type);
        s.setBasePrice(basePrice);
        s.setDurationMinutes(durationMinutes);
        s.setMaxPetWeightKg(maxWeightKg);
        s.setDescription(description);
        s.setIsActive(true);
        return s;
    }

    private Pet createPet(
            User owner, AnimalCategory category, String name, String breed,
            PetGender gender, Boolean isNeutered, LocalDate birthDate,
            BigDecimal weightKg, VaccinationStatus vaccinationStatus, String medicalNotes) {
        Pet p = new Pet();
        p.setOwner(owner);
        p.setAnimalCategory(category);
        p.setName(name);
        p.setBreed(breed);
        p.setGender(gender);
        p.setIsNeutered(isNeutered);
        p.setBirthDate(birthDate);
        p.setWeightKg(weightKg);
        p.setVaccinationStatus(vaccinationStatus);
        p.setMedicalNotes(medicalNotes);
        return p;
    }
}
