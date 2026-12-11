package com.example.bookingservice.client;

import com.example.bookingservice.dto.client.sitter.SitterProfileClientResponse;
import com.example.bookingservice.dto.client.sitter.SitterServiceClientResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;

@FeignClient(name = "identity-pet-service",contextId = "sitterClient")
public interface SitterClient {
    @GetMapping("api/identity/sitter/services/{sitterId}")
    public SitterServiceClientResponse getSitterServiceByID(@PathVariable String sitterId);

    @GetMapping("api/identity/sitter/profile/{sitterId}")
    public SitterProfileClientResponse getSitterByID(@PathVariable String sitterId);
}
