package com.example.bookingservice.enums;

import lombok.Getter;

import static com.example.bookingservice.enums.ServiceLocation.CUSTOMER_HOME;
import static com.example.bookingservice.enums.ServiceLocation.SITTER_HOME;

@Getter
public enum ServiceType {
    BOARDING(SITTER_HOME),
    WALKING(CUSTOMER_HOME),
    GROOMING(SITTER_HOME),
    DROP_IN(CUSTOMER_HOME);

    private final ServiceLocation defaultLocation;
    private ServiceType(ServiceLocation defaultLocation){
        this.defaultLocation=defaultLocation;
    }
}
