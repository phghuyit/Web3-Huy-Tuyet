package com.example.identitypetservice.seed;

import com.example.identitypetservice.enums.*;
import com.example.identitypetservice.model.news.News;
import com.example.identitypetservice.model.news.NewsCategory;
import com.example.identitypetservice.model.news.NewsContent;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.model.pet.Pet;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.model.sitter.SitterService;
import com.example.identitypetservice.model.user.Permission;
import com.example.identitypetservice.model.user.Role;
import com.example.identitypetservice.model.user.User;
import com.example.identitypetservice.repository.news.NewsCategoryRepository;
import com.example.identitypetservice.repository.news.NewsRepository;
import com.example.identitypetservice.repository.pet.AnimalCategoryRepository;
import com.example.identitypetservice.repository.pet.PetRepository;
import com.example.identitypetservice.repository.sitter.SitterProfileRepository;
import com.example.identitypetservice.repository.sitter.SitterServiceRepository;
import com.example.identitypetservice.repository.user.PermissionRepository;
import com.example.identitypetservice.repository.user.RoleRepository;
import com.example.identitypetservice.repository.user.UserRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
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
    RoleRepository roleRepository;
    PermissionRepository permissionRepository;
    AnimalCategoryRepository animalCategoryRepository;
    PetRepository petRepository;
    SitterProfileRepository sitterProfileRepository;
    SitterServiceRepository sitterServiceRepository;
    NewsCategoryRepository newsCategoryRepository;
    NewsRepository newsRepository;
    PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        Permission manageUsers = getOrCreatePermission("MANAGE_USERS", "Quản lý tài khoản người dùng");
        Permission approveKyc = getOrCreatePermission("APPROVE_KYC", "Duyệt hồ sơ KYC bảo mẫu");
        Permission manageNews = getOrCreatePermission("MANAGE_NEWS", "Quản lý bài viết tin tức");
        Permission manageBookings = getOrCreatePermission("MANAGE_BOOKINGS", "Quản lý đơn đặt lịch");
        Permission manageSchedule = getOrCreatePermission("MANAGE_SCHEDULE", "Quản lý lịch rảnh bảo mẫu");
        Permission createBooking = getOrCreatePermission("CREATE_BOOKING", "Tạo đơn đặt lịch chăm sóc");

        Role adminRole = getOrCreateRole(
                UserRole.ADMIN.name(),
                "Quản trị viên hệ thống",
                Set.of(manageUsers, approveKyc, manageNews, manageBookings, manageSchedule, createBooking)
        );
        Role sitterRole = getOrCreateRole(
                UserRole.PET_SITTER.name(),
                "Bảo mẫu chăm sóc thú cưng",
                Set.of(manageSchedule, manageBookings, createBooking)
        );
        Role customerRole = getOrCreateRole(
                UserRole.CUSTOMER.name(),
                "Khách hàng thuê chăm sóc thú cưng",
                Set.of(createBooking)
        );

        if (userRepository.existsByEmailIgnoreCase("admin@pawmew.vn")) {
            log.info("[SEEDER] Dữ liệu mẫu identity-pet-service đã tồn tại — bỏ qua bước seed.");
            return;
        }

        log.info("[SEEDER] Bắt đầu nạp dữ liệu mẫu cho identity-pet-service...");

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

        String demoPasswordHash = passwordEncoder.encode("123456");

        User admin = createUser("admin@pawmew.vn", demoPasswordHash, "Quản Trị Viên PawMew",
                "0901000001", adminRole);
        User sitterLan = createUser("sitter.lan@pawmew.vn", demoPasswordHash, "Nguyễn Ngọc Lan",
                "0902000001", sitterRole);
        User sitterMinh = createUser("sitter.minh@pawmew.vn", demoPasswordHash, "Trần Quang Minh",
                "0902000002", sitterRole);
        User sitterHoa = createUser("sitter.hoa@pawmew.vn", demoPasswordHash, "Lê Thanh Hoa",
                "0902000003", sitterRole);
        User customerHuy = createUser("customer.huy@pawmew.vn", demoPasswordHash, "Phạm Gia Huy",
                "0903000001", customerRole);
        User customerLinh = createUser("customer.linh@pawmew.vn", demoPasswordHash, "Võ Mỹ Linh",
                "0903000002", customerRole);

        userRepository.saveAllAndFlush(List.of(admin, sitterLan, sitterMinh, sitterHoa, customerHuy, customerLinh));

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

        if (newsRepository.count() == 0) {
            Map<String, NewsCategory> newsCategoriesBySlug = newsCategoryRepository.findAll().stream()
                    .collect(Collectors.toMap(NewsCategory::getSlug, Function.identity(), (a, b) -> a));

            NewsCategory careGuide = getOrCreateNewsCategory(newsCategoriesBySlug, "Cẩm nang chăm sóc",
                    "cam-nang-cham-soc", "Hướng dẫn chăm sóc thú cưng hằng ngày", 1);
            NewsCategory nutrition = getOrCreateNewsCategory(newsCategoriesBySlug, "Dinh dưỡng",
                    "dinh-duong", "Kiến thức khẩu phần ăn cho thú cưng", 2);

            News articleDog = createNews(
                    "Hướng dẫn chuẩn bị trước khi gửi chó đi lưu trú",
                    "huong-dan-chuan-bi-truoc-khi-gui-cho-di-luu-tru",
                    "Danh sách kiểm tra ngắn gọn giúp bé chó thích nghi nhanh khi ở cùng bảo mẫu.",
                    "https://cdn.pawmew.vn/news/dog-boarding-guide.jpg",
                    true,
                    now.minus(2, ChronoUnit.DAYS),
                    careGuide,
                    dog,
                    admin,
                    "<p>Hãy chuẩn bị sẵn thức ăn quen thuộc, sổ tiêm phòng và đồ chơi yêu thích của bé trước ngày bàn giao.</p>"
            );
            News articleCat = createNews(
                    "Chế độ dinh dưỡng cân bằng cho mèo nuôi trong nhà",
                    "che-do-dinh-duong-can-bang-cho-meo-nuoi-trong-nha",
                    "Gợi ý tỷ lệ thức ăn ướt, hạt khô và lượng nước mỗi ngày cho mèo trưởng thành.",
                    "https://cdn.pawmew.vn/news/cat-nutrition.jpg",
                    false,
                    now.minus(1, ChronoUnit.DAYS),
                    nutrition,
                    cat,
                    admin,
                    "<p>Mèo nuôi trong nhà cần bổ sung đủ nước sạch và kết hợp thức ăn ướt giàu protein để bảo vệ hệ tiết niệu.</p>"
            );
            newsRepository.saveAllAndFlush(List.of(articleDog, articleCat));
        }

        log.info("[SEEDER] Nạp dữ liệu mẫu thành công: 6 permissions, 3 roles, 4 danh mục, 6 users, 3 sitter profiles, 6 dịch vụ, 3 thú cưng, 2 bài viết.");
    }

    private Permission getOrCreatePermission(String name, String description) {
        return permissionRepository.findById(name)
                .orElseGet(() -> permissionRepository.save(Permission.builder()
                        .name(name)
                        .description(description)
                        .build()));
    }

    private Role getOrCreateRole(String name, String description, Set<Permission> permissions) {
        return roleRepository.findById(name)
                .map(existing -> {
                    if (existing.getPermissions() == null) {
                        existing.setPermissions(new HashSet<>(permissions));
                        return roleRepository.save(existing);
                    }
                    if (existing.getPermissions().isEmpty()) {
                        existing.getPermissions().addAll(permissions);
                        return roleRepository.save(existing);
                    }
                    return existing;
                })
                .orElseGet(() -> roleRepository.save(Role.builder()
                        .name(name)
                        .description(description)
                        .permissions(new HashSet<>(permissions))
                        .build()));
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

    private NewsCategory getOrCreateNewsCategory(
            Map<String, NewsCategory> existing, String name, String slug,
            String description, int order) {
        if (existing.containsKey(slug)) {
            return existing.get(slug);
        }
        NewsCategory c = new NewsCategory();
        c.setName(name);
        c.setSlug(slug);
        c.setDescription(description);
        c.setDisplayOrder(order);
        c.setIsActive(true);
        return newsCategoryRepository.saveAndFlush(c);
    }

    private User createUser(String email, String passwordHash, String fullName, String phone, Role role) {
        User u = new User();
        u.setEmail(email);
        u.setPasswordHash(passwordHash);
        u.setFullName(fullName);
        u.setPhone(phone);
        u.setRoles(new HashSet<>(Set.of(role)));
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

    private News createNews(
            String title, String slug, String summary, String thumbnailUrl,
            boolean isFeatured, Instant publishedAt, NewsCategory newsCategory,
            AnimalCategory animalCategory, User author, String contentHtml) {
        News news = new News();
        news.setTitle(title);
        news.setSlug(slug);
        news.setSummary(summary);
        news.setThumbnailUrl(thumbnailUrl);
        news.setStatus(NewsStatus.PUBLISHED);
        news.setViewCount(120L);
        news.setIsFeatured(isFeatured);
        news.setPublishedAt(publishedAt);
        news.setNewsCategory(newsCategory);
        news.setAnimalCategory(animalCategory);
        news.setAuthor(author);

        NewsContent content = new NewsContent();
        content.setContentHtml(contentHtml);
        content.setNews(news);
        news.setContent(content);
        return news;
    }
}
