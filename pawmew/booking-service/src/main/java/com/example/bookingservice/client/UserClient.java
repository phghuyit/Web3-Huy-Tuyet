package com.example.bookingservice.client;

import com.example.bookingservice.dto.client.UserClientResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;

@FeignClient(name = "identity-pet-service",contextId = "userClient")
public interface UserClient {

    @GetMapping("api/identity/user/{userId}")
    UserClientResponse getUserById(@PathVariable String userId);
}
