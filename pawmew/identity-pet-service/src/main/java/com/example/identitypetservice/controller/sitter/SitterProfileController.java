package com.example.identitypetservice.controller.sitter;

import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.service.sitter.SitterProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
public class SitterProfileController {
    private final SitterProfileService sitterProfileService;

    @GetMapping("/sitter/profile/{sitterId}")
    public SitterProfileResponse getSitterProfileByID(@PathVariable String sitterId){
        return sitterProfileService.getById(sitterId);
    }
}
