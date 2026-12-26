package com.student.site.student_site_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

/**
 * Represents a temporary, secure token used for the "Forgot Password" flow,
 * stored in the {@code password_reset_tokens} table.
 *
 * <p>To ensure security, the raw token is sent to the user's email, while
 * only a cryptographic SHA-256 hash is stored in this table. Tokens are
 * short-lived (e.g., 15-30 minutes) and single-use.</p>
 *
 * <p>The database schema is strictly managed by PostgreSQL scripts.
 * Hibernate is configured with {@code ddl-auto=validate}.</p>
 */
@Entity
@Table(name = "password_reset_tokens")
@Getter
@Setter
@NoArgsConstructor
public class PasswordResetToken {

    /**
     * Unique identifier of the password reset token record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    /**
     * The user requesting the password reset.
     *
     * <p>Configured with {@code FetchType.LAZY} to ensure optimal database
     * query performance.</p>
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /**
     * SHA-256 hash of the reset token sent to the user.
     *
     * <p>Hashing prevents malicious actors with read-only database access
     * from executing unauthorized password resets.</p>
     */
    @Column(name = "token_hash", nullable = false, unique = true, length = 255)
    private String tokenHash;

    /**
     * The absolute date and time when this reset token expires.
     */
    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    /**
     * Timestamp indicating when this token was successfully used to reset a password.
     *
     * <p>If this field is not null, the token is considered consumed and
     * can no longer be used.</p>
     */
    @Column(name = "used_at")
    private Instant usedAt;

    /**
     * Timestamp at which the reset request was created.
     */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}