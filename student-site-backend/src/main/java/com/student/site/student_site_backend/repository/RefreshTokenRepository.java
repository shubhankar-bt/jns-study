
package com.student.site.student_site_backend.repository;

import com.student.site.student_site_backend.entity.RefreshToken;
import com.student.site.student_site_backend.entity.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Data access layer for refresh token persistence,
 * session validation and revocation.
 */
@Repository
public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, Long> {

    /**
     * Retrieves a refresh token without acquiring
     * an explicit write lock.
     *
     * Suitable for read-only operations.
     */
    Optional<RefreshToken> findByTokenHash(String tokenHash);

    /**
     * Retrieves a refresh token while acquiring a
     * pessimistic write lock on the database row.
     *
     * Must be invoked within an active transaction.
     *
     * Used for security-sensitive operations such as
     * token rotation and session revocation.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT rt
            FROM RefreshToken rt
            WHERE rt.tokenHash = :tokenHash
            """)
    Optional<RefreshToken> findByTokenHashForUpdate(
            @Param("tokenHash") String tokenHash
    );

    /**
     * Retrieves all refresh tokens associated
     * with the specified user.
     */
    List<RefreshToken> findAllByUser(User user);
}
