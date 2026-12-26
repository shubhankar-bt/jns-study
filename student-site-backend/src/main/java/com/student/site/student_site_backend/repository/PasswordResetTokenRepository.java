package com.student.site.student_site_backend.repository;

import com.student.site.student_site_backend.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Data access layer for the {@link PasswordResetToken} entity.
 *
 * <p>Manages the short-lived tokens generated during the forgot-password flow.</p>
 */
@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    /**
     * Finds a password reset token record by its hashed value.
     *
     * <p>When a user clicks the password reset link in their email, the raw
     * token is extracted from the URL, hashed, and looked up using this method.</p>
     *
     * @param tokenHash the SHA-256 hash of the reset token
     * @return an {@code Optional} containing the reset record if it exists
     */
    java.util.List<PasswordResetToken> findAllByUserAndUsedAtIsNull(com.student.site.student_site_backend.entity.User user);
    Optional<PasswordResetToken> findByTokenHash(String tokenHash);
}