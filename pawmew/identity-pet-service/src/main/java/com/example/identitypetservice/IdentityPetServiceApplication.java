package com.example.identitypetservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@EnableFeignClients
@SpringBootApplication
public class IdentityPetServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(IdentityPetServiceApplication.class, args);
    }

}
