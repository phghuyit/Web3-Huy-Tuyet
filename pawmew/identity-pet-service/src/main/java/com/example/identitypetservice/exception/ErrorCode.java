package com.example.identitypetservice.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@Getter
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(9999, "Uncategorized system error", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_KEY(1001, "Invalid error key", HttpStatus.BAD_REQUEST),
    INVALID_INPUT(1002, "Invalid input data", HttpStatus.BAD_REQUEST),

    UNAUTHENTICATED(1003, "Unauthenticated or invalid credentials", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1004, "You do not have permission to perform this action", HttpStatus.FORBIDDEN),
    USER_EXISTED(1005, "Email or phone number already exists", HttpStatus.CONFLICT),
    USER_NOT_EXISTED(1006, "User not found", HttpStatus.NOT_FOUND),
    USER_INACTIVE(1007, "Account is locked or inactive", HttpStatus.FORBIDDEN),
    PASSWORD_TOO_LONG(1008, "Password exceeds 72 UTF-8 bytes", HttpStatus.BAD_REQUEST),
    TOKEN_VERIFIER_INIT_FAILED(1009, "Failed to initialize token verifier", HttpStatus.INTERNAL_SERVER_ERROR),
    TOKEN_INVALID(1010, "Invalid or malformed token", HttpStatus.UNAUTHORIZED),
    TOKEN_GENERATION_FAILED(1011, "Failed to generate authentication token", HttpStatus.INTERNAL_SERVER_ERROR),
    ROLE_NOT_FOUND(1012, "Role not found", HttpStatus.NOT_FOUND),
    ROLE_EXISTED(1013, "Role already exists", HttpStatus.CONFLICT),
    PERMISSION_NOT_FOUND(1014, "Permission not found", HttpStatus.NOT_FOUND),
    PERMISSION_EXISTED(1015, "Permission already exists", HttpStatus.CONFLICT),

    ANIMAL_CATEGORY_NOT_FOUND(2001, "Animal category not found", HttpStatus.NOT_FOUND),
    ANIMAL_CATEGORY_EXISTED(2002, "Animal category already exists", HttpStatus.CONFLICT),
    PET_NOT_FOUND(2003, "Pet not found", HttpStatus.NOT_FOUND),
    ANIMAL_CATEGORY_INACTIVE(2004, "Animal category is inactive", HttpStatus.BAD_REQUEST),

    SITTER_PROFILE_NOT_FOUND(3001, "Sitter profile not found", HttpStatus.NOT_FOUND),
    SITTER_PROFILE_EXISTED(3002, "Sitter profile already exists", HttpStatus.CONFLICT),
    SITTER_SERVICE_NOT_FOUND(3003, "Sitter service not found", HttpStatus.NOT_FOUND),
    SITTER_SERVICE_EXISTED(3004, "Service for this animal category already exists", HttpStatus.CONFLICT),
    INVALID_KYC_STATUS(3005, "Invalid KYC verification status", HttpStatus.CONFLICT),

    NEWS_CATEGORY_NOT_FOUND(4001, "News category not found", HttpStatus.NOT_FOUND),
    NEWS_CATEGORY_EXISTED(4002, "News category already exists", HttpStatus.CONFLICT),
    NEWS_NOT_FOUND(4003, "News article not found", HttpStatus.NOT_FOUND),
    NEWS_SLUG_EXISTED(4004, "News article slug already exists", HttpStatus.CONFLICT),
    NEWS_CONTENT_NOT_FOUND(4005, "News article content not found", HttpStatus.NOT_FOUND);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
