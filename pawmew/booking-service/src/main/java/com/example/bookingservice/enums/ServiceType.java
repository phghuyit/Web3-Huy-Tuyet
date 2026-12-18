package com.example.bookingservice.enums;

import lombok.Getter;

import static com.example.bookingservice.enums.ServiceLocation.CUSTOMER_HOME;
import static com.example.bookingservice.enums.ServiceLocation.SITTER_HOME;

@Getter
public enum ServiceType {
    BOARDING(SITTER_HOME, SlotType.BOARDING),
    WALKING(CUSTOMER_HOME, SlotType.VISIT),
    GROOMING(SITTER_HOME, SlotType.BOARDING),
    DROP_IN(CUSTOMER_HOME, SlotType.VISIT);

    private final ServiceLocation defaultLocation;
    private final SlotType defaultSlotType;

    ServiceType(ServiceLocation defaultLocation, SlotType defaultSlotType) {
        this.defaultLocation = defaultLocation;
        this.defaultSlotType = defaultSlotType;
    }
}
