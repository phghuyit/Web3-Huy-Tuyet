package com.example.bookingservice.dto;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults()
public class ApiResponse<T>{
    int code=1000;
    String message=null;
    T result;
}
