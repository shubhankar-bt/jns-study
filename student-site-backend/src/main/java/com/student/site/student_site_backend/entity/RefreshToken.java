package com.student.site.student_site_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;

/**
 * Represents a secure, long-lived refresh token stored in the {@code refresh_tokens} table.
 *
 * <p>This entity is central to the stateless JWT authentication architecture.
 * While access tokens are short-lived and verified without database lookups,
 * refresh tokens are persisted to allow the application to remotely revoke
 * sessions (e.g., during logout or suspicious activity).</p>
 *
 * <p>The actual token string is never stored. The {@code tokenHash} field
 * contains a SHA-256 hash of the token, ensuring that compromised database
 * backups do not yield active session tokens.</p>
 *
 * <p>The database schema is strictly managed by PostgreSQL scripts.
 * Hibernate is configured with {@code ddl-auto=validate}.</p>
 */
@Entity
@Table(name = "refresh_tokens")
@Getter
@Setter
@NoArgsConstructor
public class RefreshToken {

    /**
     * Unique identifier of the refresh token record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    /**
     * The user associated with this refresh token.
     *
     * <p>Configured with {@code FetchType.LAZY} to prevent Hibernate from
     * eagerly fetching the entire User entity whenever a token is queried,
     * which optimizes database performance.</p>
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /**
     * SHA-256 hash of the cryptographically random token string.
     *
     * <p>The raw token is returned to the client as an HttpOnly cookie exactly
     * once upon generation. Future validation relies on hashing the incoming
     * cookie and comparing it against this field.</p>
     */
    @Column(name = "token_hash", nullable = false, unique = true, length = 255)
    private String tokenHash;

    /**
     * The absolute date and time when this token expires.
     *
     * <p>Once this timestamp is reached, the user must re-authenticate with
     * their credentials to establish a new session.</p>
     */
    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    /**
     * Timestamp indicating when this token was explicitly revoked.
     *
     * <p>Populated during explicit logouts, password resets, or administrative
     * session terminations. A non-null value immediately invalidates the token.</p>
     */
    @Column(name = "revoked_at")
    private Instant revokedAt;

    /**
     * Timestamp of the last time this token was used to issue a new Access Token.
     *
     * <p>Useful for auditing active sessions and detecting dormant but
     * unexpired tokens.</p>
     */
    @Column(name = "last_used_at")
    private Instant lastUsedAt;

    /**
     * Timestamp at which the token was created and issued.
     *
     * <p>Hibernate populates this value when the entity is first persisted.</p>
     */
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}