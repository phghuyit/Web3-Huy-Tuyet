package com.example.identitypetservice.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@Getter
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(9999, "Lỗi hệ thống chưa phân loại", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_KEY(1001, "Mã lỗi không hợp lệ", HttpStatus.BAD_REQUEST),
    INVALID_INPUT(1002, "Dữ liệu đầu vào không hợp lệ", HttpStatus.BAD_REQUEST),

    UNAUTHENTICATED(1003, "Chưa xác thực hoặc thông tin đăng nhập không đúng", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1004, "Bạn không có quyền thực hiện thao tác này", HttpStatus.FORBIDDEN),
    USER_EXISTED(1005, "Email hoặc số điện thoại đã tồn tại", HttpStatus.CONFLICT),
    USER_NOT_EXISTED(1006, "Không tìm thấy người dùng", HttpStatus.NOT_FOUND),
    USER_INACTIVE(1007, "Tài khoản đang bị khóa hoặc chưa kích hoạt", HttpStatus.FORBIDDEN),
    PASSWORD_TOO_LONG(1008, "Mật khẩu vượt quá 72 byte UTF-8", HttpStatus.BAD_REQUEST),
    TOKEN_VERIFIER_INIT_FAILED(1009, "Khởi tạo khóa xác thực thất bại", HttpStatus.INTERNAL_SERVER_ERROR),
    TOKEN_INVALID(1010, "Token không hợp lệ hoặc không thể giải mã", HttpStatus.UNAUTHORIZED),
    TOKEN_GENERATION_FAILED(1011, "Tạo token xác thực thất bại", HttpStatus.INTERNAL_SERVER_ERROR),
    ROLE_NOT_FOUND(1012, "Không tìm thấy vai trò", HttpStatus.NOT_FOUND),
    ROLE_EXISTED(1013, "Vai trò đã tồn tại", HttpStatus.CONFLICT),
    PERMISSION_NOT_FOUND(1014, "Không tìm thấy quyền", HttpStatus.NOT_FOUND),
    PERMISSION_EXISTED(1015, "Quyền đã tồn tại", HttpStatus.CONFLICT),

    ANIMAL_CATEGORY_NOT_FOUND(2001, "Không tìm thấy danh mục loài thú cưng", HttpStatus.NOT_FOUND),
    ANIMAL_CATEGORY_EXISTED(2002, "Danh mục loài thú cưng đã tồn tại", HttpStatus.CONFLICT),
    PET_NOT_FOUND(2003, "Không tìm thấy thú cưng", HttpStatus.NOT_FOUND),
    ANIMAL_CATEGORY_INACTIVE(2004, "Danh mục loài thú cưng đã ngừng hoạt động", HttpStatus.BAD_REQUEST),

    SITTER_PROFILE_NOT_FOUND(3001, "Không tìm thấy hồ sơ người chăm sóc", HttpStatus.NOT_FOUND),
    SITTER_PROFILE_EXISTED(3002, "Hồ sơ người chăm sóc đã tồn tại", HttpStatus.CONFLICT),
    SITTER_SERVICE_NOT_FOUND(3003, "Không tìm thấy dịch vụ của người chăm sóc", HttpStatus.NOT_FOUND),
    SITTER_SERVICE_EXISTED(3004, "Dịch vụ này cho loài thú cưng đã tồn tại", HttpStatus.CONFLICT),
    INVALID_KYC_STATUS(3005, "Trạng thái xác minh KYC không hợp lệ", HttpStatus.CONFLICT),

    NEWS_CATEGORY_NOT_FOUND(4001, "Không tìm thấy danh mục tin tức", HttpStatus.NOT_FOUND),
    NEWS_CATEGORY_EXISTED(4002, "Danh mục tin tức đã tồn tại", HttpStatus.CONFLICT),
    NEWS_NOT_FOUND(4003, "Không tìm thấy bài viết tin tức", HttpStatus.NOT_FOUND),
    NEWS_SLUG_EXISTED(4004, "Đường dẫn (slug) bài viết đã tồn tại", HttpStatus.CONFLICT),
    NEWS_CONTENT_NOT_FOUND(4005, "Không tìm thấy nội dung bài viết", HttpStatus.NOT_FOUND);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}
