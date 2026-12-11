package com.example.identitypetservice.dto;

import com.example.identitypetservice.dto.request.pet.PetCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterServiceCreateRequest;
import com.example.identitypetservice.dto.request.sitter.SitterServiceUpdateRequest;
import com.example.identitypetservice.dto.request.user.UserCreateRequest;
import com.example.identitypetservice.dto.response.sitter.SitterProfilePrivateResponse;
import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.enums.ServiceType;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;

class IdentityDtoTests {

    @Test
    void passwordIsAcceptedOnInputButNeverWrittenBackAsJson() {
        var mapper = JsonMapper.builder().build();
        UserCreateRequest request = mapper.readValue("""
                {"email":"an@example.com","password":"example-password","fullName":"An"}
                """, UserCreateRequest.class);
        assertEquals("example-password", request.getPassword());
        var output = mapper.readTree(mapper.writeValueAsString(request));
        assertFalse(output.has("password"));
        assertFalse(output.has("passwordHash"));
        assertEquals("an@example.com", output.get("email").asString());
    }

    @Test
    void publicSitterResponseDoesNotExposePrivateProfileDetails() {
        var mapper = JsonMapper.builder().build();
        SitterProfileResponse response = new SitterProfileResponse();
        response.setBio("Pet sitter");
        var output = mapper.readTree(mapper.writeValueAsString(response));
        for (String privateField : List.of("addressDetail", "kycDocumentUrls", "bankName", "bankAccountNo", "bankAccountHolder")) {
            assertFalse(output.has(privateField), privateField);
        }

        SitterProfilePrivateResponse privateResponse = new SitterProfilePrivateResponse();
        privateResponse.setBankAccountNo("test-account");
        var privateOutput = mapper.readTree(mapper.writeValueAsString(privateResponse));
        assertEquals("test-account", privateOutput.get("bankAccountNo").asString());
    }

    @Test
    void checksServiceDurationAgainstServiceTypeForCreateAndUpdate() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            SitterServiceCreateRequest request = new SitterServiceCreateRequest();
            request.setAnimalCategoryId(UUID.randomUUID().toString());
            request.setBasePrice(150000L);
            request.setServiceType(ServiceType.BOARDING);
            assertTrue(validator.validate(request).isEmpty());

            request.setDurationMinutes(30);
            assertFalse(validator.validate(request).isEmpty());
            request.setServiceType(ServiceType.WALKING);
            assertTrue(validator.validate(request).isEmpty());
            request.setDurationMinutes(null);
            assertFalse(validator.validate(request).isEmpty());
            request.setDurationMinutes(10);
            assertFalse(validator.validate(request).isEmpty());

            SitterServiceUpdateRequest update = new SitterServiceUpdateRequest();
            update.setAnimalCategoryId(UUID.randomUUID().toString());
            update.setBasePrice(80000L);
            update.setServiceType(ServiceType.WALKING);
            update.setIsActive(true);
            assertFalse(validator.validate(update).isEmpty());
            update.setDurationMinutes(30);
            assertTrue(validator.validate(update).isEmpty());
        }
    }

    @Test
    void rejectsInvalidPetDetailsBeforeReachingTheDatabase() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            PetCreateRequest request = new PetCreateRequest();
            request.setAnimalCategoryId(UUID.randomUUID().toString());
            request.setName("Miu");
            request.setBirthDate(LocalDate.now().plusDays(1));
            request.setWeightKg(BigDecimal.ZERO);
            Set<String> fields = validator.validate(request).stream()
                    .map(violation -> violation.getPropertyPath().toString())
                    .collect(Collectors.toSet());
            assertEquals(Set.of("birthDate", "weightKg"), fields);

            request.setBirthDate(LocalDate.now());
            request.setWeightKg(new BigDecimal("4.25"));
            assertTrue(validator.validate(request).isEmpty());
        }
    }
}
