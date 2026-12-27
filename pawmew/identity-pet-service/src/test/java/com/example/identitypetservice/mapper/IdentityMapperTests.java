package com.example.identitypetservice.mapper;

import com.example.identitypetservice.dto.request.sitter.SitterProfileUpdateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterServiceUpdateRequest;
import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.request.user.UserUpdateRequest;
import com.example.identitypetservice.enums.KycStatus;
import com.example.identitypetservice.enums.ServiceType;
import com.example.identitypetservice.enums.UserRole;
import com.example.identitypetservice.enums.UserStatus;
import com.example.identitypetservice.mapper.pet.PetMapper;
import com.example.identitypetservice.mapper.sitter.SitterProfileMapper;
import com.example.identitypetservice.mapper.sitter.SitterServiceMapper;
import com.example.identitypetservice.mapper.user.UserMapper;
import com.example.identitypetservice.model.pet.AnimalCategory;
import com.example.identitypetservice.model.pet.Pet;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.model.sitter.SitterService;
import com.example.identitypetservice.model.user.User;
import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class IdentityMapperTests {

    @Test
    void userMappingNeverStoresRawPasswordOrChangesAccountPrivilegesDuringProfileUpdate() {
        UserMapper mapper = Mappers.getMapper(UserMapper.class);
        UserCreateRequest create = new UserCreateRequest();
        create.setEmail("an@example.com");
        create.setPassword("example-password");
        create.setFullName("An");
        User user = mapper.toEntity(create);
        assertNull(user.getId());
        assertNull(user.getPasswordHash());
        assertEquals(java.util.Set.of(UserRole.CUSTOMER.name()), user.getRoles());
        assertEquals(UserStatus.ACTIVE, user.getStatus());

        String id = UUID.randomUUID().toString();
        Instant createdAt = Instant.parse("2026-01-01T00:00:00Z");
        user.setId(id);
        user.setPasswordHash("already-hashed-password");
        user.setStatus(UserStatus.BANNED);
        user.setCreatedAt(createdAt);
        user.setPhone("0123456789");
        UserUpdateRequest update = new UserUpdateRequest();
        update.setFullName("New name");
        mapper.updateEntity(update, user);

        assertEquals(id, user.getId());
        assertEquals("already-hashed-password", user.getPasswordHash());
        assertEquals("an@example.com", user.getEmail());
        assertEquals(java.util.Set.of(UserRole.ADMIN.name()), user.getRoles());
        assertEquals(UserStatus.BANNED, user.getStatus());
        assertEquals(createdAt, user.getCreatedAt());
        assertEquals("New name", user.getFullName());
        assertNull(user.getPhone());
    }

    @Test
    void sitterProfileUpdatePreservesReviewDecisionAndRatings() {
        SitterProfileMapper mapper = Mappers.getMapper(SitterProfileMapper.class);
        User owner = new User();
        owner.setId(UUID.randomUUID().toString());
        User reviewer = new User();
        reviewer.setId(UUID.randomUUID().toString());
        SitterProfile profile = new SitterProfile();
        profile.setUser(owner);
        profile.setUserId(owner.getId());
        profile.setKycStatus(KycStatus.VERIFIED);
        profile.setKycReviewedBy(reviewer);
        profile.setRatingSum(9L);
        profile.setRatingCount(2);
        profile.setRating(new BigDecimal("4.50"));

        SitterProfileUpdateRequest update = new SitterProfileUpdateRequest();
        update.setBio("New introduction");
        update.setExperienceYears(3);
        update.setIsAcceptingBookings(false);
        update.setBankAccountNo("test-account");
        update.setKycDocumentUrls(List.of("https://example.com/document.jpg"));
        mapper.updateEntity(update, profile);

        assertSame(owner, profile.getUser());
        assertEquals(owner.getId(), profile.getUserId());
        assertEquals(KycStatus.VERIFIED, profile.getKycStatus());
        assertSame(reviewer, profile.getKycReviewedBy());
        assertEquals(9L, profile.getRatingSum());
        assertEquals(2, profile.getRatingCount());
        assertEquals(new BigDecimal("4.50"), profile.getRating());
        assertEquals("New introduction", mapper.toResponse(profile).getBio());
        var privateResponse = mapper.toPrivateResponse(profile);
        assertEquals("test-account", privateResponse.getBankAccountNo());
        assertEquals(reviewer.getId(), privateResponse.getKycReviewedById());
        assertEquals(update.getKycDocumentUrls(), privateResponse.getKycDocumentUrls());
    }

    @Test
    void flattensEntityRelationsAndPreservesServiceOwnershipDuringUpdate() {
        User owner = new User();
        owner.setId(UUID.randomUUID().toString());
        AnimalCategory category = new AnimalCategory();
        category.setId(UUID.randomUUID().toString());
        category.setName("Cat");
        Pet pet = new Pet();
        pet.setOwner(owner);
        pet.setAnimalCategory(category);
        var petResponse = Mappers.getMapper(PetMapper.class).toResponse(pet);
        assertEquals(owner.getId(), petResponse.getOwnerId());
        assertEquals(category.getId(), petResponse.getAnimalCategoryId());
        assertEquals("Cat", petResponse.getAnimalCategoryName());

        SitterProfile sitter = new SitterProfile();
        sitter.setUserId(owner.getId());
        SitterService service = new SitterService();
        service.setId(UUID.randomUUID().toString());
        String id = service.getId();
        service.setSitter(sitter);
        service.setAnimalCategory(category);
        SitterServiceUpdateRequest update = new SitterServiceUpdateRequest();
        update.setServiceType(ServiceType.WALKING);
        update.setBasePrice(80000L);
        update.setDurationMinutes(30);
        update.setIsActive(true);
        SitterServiceMapper mapper = Mappers.getMapper(SitterServiceMapper.class);
        mapper.updateEntity(update, service);

        assertEquals(id, service.getId());
        assertSame(sitter, service.getSitter());
        assertSame(category, service.getAnimalCategory());
        var response = mapper.toResponse(service);
        assertEquals(owner.getId(), response.getSitterId());
        assertEquals(category.getId(), response.getAnimalCategoryId());
        assertEquals("Cat", response.getAnimalCategoryName());
    }
}
