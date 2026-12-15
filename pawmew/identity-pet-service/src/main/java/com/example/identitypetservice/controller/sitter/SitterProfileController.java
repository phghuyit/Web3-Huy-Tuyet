package com.example.identitypetservice.controller.sitter;

import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.model.sitter.SitterProfile;
import com.example.identitypetservice.service.sitter.SitterProfileService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SitterProfileController {
    SitterProfileService sitterProfileService;

    @GetMapping("/sitter/profile/{sitterId}")
    public SitterProfileResponse getSitterProfileByID(@PathVariable String sitterId){
        return sitterProfileService.getById(sitterId);
    }
}
