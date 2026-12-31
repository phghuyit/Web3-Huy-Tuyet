package com.example.bookingservice.controller;

import com.example.bookingservice.client.PetClient;
import com.example.bookingservice.client.SitterClient;
import com.example.bookingservice.client.UserClient;
import com.example.bookingservice.dto.client.PetClientResponse;
import com.example.bookingservice.dto.client.UserClientResponse;
import com.example.bookingservice.dto.client.sitter.SitterServiceClientResponse;
import com.example.bookingservice.model.SitterSchedule;
import com.example.bookingservice.repository.SitterScheduleRepository;
import com.jayway.jsonpath.JsonPath;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Chạy trên PostgreSQL local; @Transactional tự hoàn tác dữ liệu sau mỗi test
@SpringBootTest(properties = "app.seed.enabled=false")
@AutoConfigureMockMvc
@Transactional
class SitterScheduleTests {

    @Autowired
    MockMvc mockMvc;
    @Autowired
    SitterScheduleRepository schedules;
    @Value("${jwt.signer-key}")
    String signerKey;
    @MockitoBean
    UserClient userClient;
    @MockitoBean
    PetClient petClient;
    @MockitoBean
    SitterClient sitterClient;

    private final String sitter = UUID.randomUUID().toString();
    private final String customer = UUID.randomUUID().toString();
    private final LocalDate day = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).plusDays(5);

    @BeforeEach
    void otherServices() {
        UserClientResponse user = new UserClientResponse();
        user.setId(sitter);
        user.setFullName("Lan");
        user.setPhone("0900000000");
        when(userClient.getUserById(any())).thenReturn(user);
        PetClientResponse pet = new PetClientResponse();
        pet.setName("Mực");
        pet.setAnimalCategoryId("dog");
        pet.setAnimalCategoryName("Chó");
        pet.setVaccinationStatus("UP_TO_DATE");
        when(petClient.getPetById(any())).thenReturn(pet);
        when(sitterClient.getSitterServiceByID(any())).thenReturn(List.of(service("BOARDING"), service("GROOMING")));
    }

    private SitterServiceClientResponse service(String type) {
        SitterServiceClientResponse service = new SitterServiceClientResponse();
        service.setId(UUID.randomUUID().toString());
        service.setServiceType(type);
        service.setAnimalCategoryId("dog");
        service.setBasePrice(100_000L);
        service.setIsActive(true);
        return service;
    }

    private ResultActions call(HttpMethod method, String path, String userId, String body) throws Exception {
        SignedJWT token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject(userId).claim("scope", "PET_SITTER")
                .expirationTime(Date.from(Instant.now().plusSeconds(60)))
                .build());
        token.sign(new MACSigner(signerKey.getBytes()));
        return mockMvc.perform(request(method, path)
                .header("Authorization", "Bearer " + token.serialize())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }

    private String open(LocalDate date, int boarding) throws Exception {
        // sitterId gửi kèm phải bị bỏ qua, luôn lấy người đang đăng nhập
        String json = call(HttpMethod.POST, "/api/schedule", sitter,
                "{\"sitterId\":\"nguoi-khac\",\"workDate\":\"%s\",\"boardingCapacity\":%d,\"visitCapacity\":0}".formatted(date, boarding))
                .andExpect(status().isOk()).andExpect(jsonPath("$.sitterId").value(sitter))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(json, "$.id");
    }

    private String detail(String type, LocalDate from, LocalDate to) {
        return "{\"serviceType\":\"%s\",\"serviceStartAt\":\"%sT09:00:00+07:00\",\"serviceEndAt\":\"%sT17:00:00+07:00\",\"pets\":[{\"petId\":\"p\",\"sitterServiceId\":\"s\"}]}"
                .formatted(type, from, to);
    }

    private ResultActions book(String... details) throws Exception {
        return call(HttpMethod.POST, "/api/bookings/create", customer,
                "{\"customerName\":\"Huy\",\"customerPhone\":\"0900000001\",\"sitterId\":\"%s\",\"details\":[%s]}"
                        .formatted(sitter, String.join(",", details)));
    }

    @Test
    void onlyTheOwnerCanChangeASchedule() throws Exception {
        String id = open(day, 2);
        call(HttpMethod.PUT, "/api/schedule/" + id, customer, "{\"boardingCapacity\":9}").andExpect(status().isNotFound());
        call(HttpMethod.DELETE, "/api/schedule/" + id, customer, "").andExpect(status().isNotFound());
        call(HttpMethod.PUT, "/api/schedule/" + id, sitter, "{\"boardingCapacity\":3}")
                .andExpect(status().isOk()).andExpect(jsonPath("$.boardingCapacity").value(3));
    }

    @Test
    void deletedDayCanBeOpenedAgain() throws Exception {
        String id = open(day, 1);
        call(HttpMethod.DELETE, "/api/schedule/" + id, sitter, "").andExpect(status().isNoContent());
        schedules.flush();
        open(day, 2);
        schedules.flush();
    }

    @Test
    void bookingNeedsEveryNightOpenButNotThePickupDay() throws Exception {
        open(day, 1);
        book(detail("BOARDING", day, day.plusDays(2))).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(5108));
        open(day.plusDays(1), 1);
        String json = book(detail("BOARDING", day, day.plusDays(2))).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        call(HttpMethod.PATCH, "/api/bookings/" + JsonPath.read(json, "$.result.id") + "/accept", sitter, "")
                .andExpect(status().isOk()).andExpect(jsonPath("$.result.status").value("AWAITING_PAYMENT"));
        // Đơn trên đã giữ chỗ duy nhất
        book(detail("BOARDING", day, day.plusDays(1))).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(5105));
    }

    @Test
    void closedDayAndSharedCapacityAreChecked() throws Exception {
        String id = open(day, 1);
        // Lưu trú và tắm cùng ngày dùng chung một chỗ
        book(detail("BOARDING", day, day.plusDays(1)), detail("GROOMING", day, day))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(5105));
        SitterSchedule schedule = schedules.findById(id).orElseThrow();
        schedule.setIsAvailable(false);
        schedules.saveAndFlush(schedule);
        book(detail("GROOMING", day, day)).andExpect(status().isConflict()).andExpect(jsonPath("$.code").value(5104));
    }
}
