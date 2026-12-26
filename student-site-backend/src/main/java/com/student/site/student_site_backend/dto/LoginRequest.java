package com.student.site.student_site_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Data Transfer Object (DTO) for authenticating a user.
 *
 * <p>Spring Boot's validation framework automatically verifies these
 * constraints before the request reaches the controller layer, preventing
 * malformed requests from consuming backend resources.</p>
 */
@Getter
@Setter
public class LoginRequest {

    /**
     * The user's email address. Must be a well-formed email string.
     */
    @NotBlank(message = "Email is required")
    @Email(message = "Must be a valid email address")
    private String email;

    /**
     * The user's plain-text password.
     */
    @NotBlank(message = "Password is required")
    @Size(max = 72, message = "Invalid email or password")
    private String password;
}