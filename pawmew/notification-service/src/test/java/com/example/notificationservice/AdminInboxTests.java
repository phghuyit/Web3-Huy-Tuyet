package com.example.notificationservice;

import com.example.notificationservice.messaging.AdminNotificationMessage;
import com.example.notificationservice.repository.NotificationRepository;
import com.example.notificationservice.service.AdminNotificationService;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Date;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Chạy trên PostgreSQL local; @Transactional tự hoàn tác dữ liệu sau mỗi test
@SpringBootTest(properties = {"app.seed.enabled=false", "spring.rabbitmq.listener.simple.auto-startup=false"})
@AutoConfigureMockMvc
@Transactional
class AdminInboxTests {

    @Autowired
    MockMvc mockMvc;
    @Autowired
    AdminNotificationService service;
    @Autowired
    NotificationRepository notifications;
    @Value("${jwt.signer-key}")
    String signerKey;

    private final String adminA = UUID.randomUUID().toString();
    private final String adminB = UUID.randomUUID().toString();

    private String token(String userId, String scope) throws Exception {
        SignedJWT token = new SignedJWT(new JWSHeader(JWSAlgorithm.HS512), new JWTClaimsSet.Builder()
                .subject(userId).claim("scope", scope)
                .expirationTime(Date.from(Instant.now().plusSeconds(60)))
                .build());
        token.sign(new MACSigner(signerKey.getBytes()));
        return "Bearer " + token.serialize();
    }

    private ResultActions inbox(String adminId) throws Exception {
        return mockMvc.perform(get("/api/notification/admin/inbox").header("Authorization", token(adminId, "ADMIN")));
    }

    private ResultActions patch(String path, String adminId) throws Exception {
        return mockMvc.perform(request(HttpMethod.PATCH, "/api/notification/admin/" + path)
                .header("Authorization", token(adminId, "ADMIN")));
    }

    private void receive(String key) {
        service.save(new AdminNotificationMessage(key, "DISPUTE_OPENED", "Khách vừa khiếu nại", "Đơn X", "PAYMENT", "p-1"));
        notifications.flush();
    }

    @Test
    void onlyAdminsCanUseTheService() throws Exception {
        for (String path : new String[]{"/api/notification/admin/inbox", "/api/notification/getNotifications"}) {
            mockMvc.perform(get(path)).andExpect(status().isUnauthorized());
            mockMvc.perform(get(path).header("Authorization", token("c-1", "CUSTOMER"))).andExpect(status().isForbidden());
        }
    }

    @Test
    void sameEventIsStoredOnce() {
        long before = notifications.count();
        receive("test:same");
        receive("test:same");
        assertThat(notifications.count()).isEqualTo(before + 1);
    }

    @Test
    void eachAdminHasTheirOwnReadState() throws Exception {
        patch("read-all", adminA).andExpect(status().isOk());
        patch("read-all", adminB).andExpect(status().isOk());
        receive("test:one");
        receive("test:two");
        inbox(adminA).andExpect(status().isOk())
                .andExpect(jsonPath("$.result.unreadCount").value(2))
                .andExpect(jsonPath("$.result.items[0].isRead").value(false))
                .andExpect(jsonPath("$.result.items[0].referenceId").value("p-1"));

        String id = notifications.findAll().stream()
                .filter(n -> n.getDedupeKey().equals("test:one")).findFirst().orElseThrow().getId();
        patch(id + "/read", adminA).andExpect(status().isOk());
        patch(id + "/read", adminA).andExpect(status().isOk());
        inbox(adminA).andExpect(jsonPath("$.result.unreadCount").value(1));
        inbox(adminB).andExpect(jsonPath("$.result.unreadCount").value(2));

        patch("read-all", adminB).andExpect(status().isOk());
        inbox(adminB).andExpect(jsonPath("$.result.unreadCount").value(0));
        inbox(adminA).andExpect(jsonPath("$.result.unreadCount").value(1));
    }

    @Test
    void unknownNotificationReturnsNotFound() throws Exception {
        patch("khong-co/read", adminA).andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value(7001));
    }
}
