package com.example.identitypetservice.controller.sitter;

import com.example.identitypetservice.dto.response.sitter.SitterProfileResponse;
import com.example.identitypetservice.dto.response.sitter.SitterServiceResponse;
import com.example.identitypetservice.service.sitter.SitterServiceService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SitterServiceController {
    SitterServiceService sitterServiceService;

    @GetMapping("/sitter/services/{sitterId}")
    public List<SitterServiceResponse> getSitterServiceByID(@PathVariable String sitterId){
        return sitterServiceService.getAll(sitterId);
    }
}
