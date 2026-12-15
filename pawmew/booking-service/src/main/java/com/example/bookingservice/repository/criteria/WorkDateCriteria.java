package com.example.bookingservice.repository.criteria;

import lombok.AccessLevel;
import lombok.experimental.FieldDefaults;

@FieldDefaults(level = AccessLevel.PRIVATE)
public class WorkDateCriteria {
    String key;
    String operator;
    Object value;
}
