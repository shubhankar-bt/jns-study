package com.student.site.student_site_backend.dto;

import com.student.site.student_site_backend.entity.User;
import com.student.site.student_site_backend.entity.UserRole;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

/**
 * Data Transfer Object (DTO) representing public user profile information.
 *
 * <p>This class strictly controls what user data leaves the backend. Highly
 * sensitive fields such as {@code passwordHash}, {@code failedLoginAttempts},
 * and {@code lockedUntil} are intentionally excluded from this payload.</p>
 */
@Getter
@Builder
public class UserResponse {

    private final Long id;
    private final String email;
    private final String firstName;
    private final String lastName;
    private final UserRole role;
    private final Boolean isEmailVerified;
    private final Instant createdAt;

    /**
     * Factory method to safely map a JPA {@link User} entity to its public DTO.
     *
     * @param user the persistent user entity
     * @return the safe, sanitized response object
     */
    public static UserResponse fromEntity(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole())
                .isEmailVerified(user.getIsEmailVerified())
                .createdAt(user.getCreatedAt())
                .build();
    }
}