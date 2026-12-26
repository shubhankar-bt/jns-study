package com.student.site.student_site_backend.repository;

import com.student.site.student_site_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository responsible for persistence operations on {@link User} entities.
 *
 * <p>Provides the standard CRUD operations inherited from {@link JpaRepository}
 * and exposes queries required for user lookup and account management.</p>
 *
 * <p>The repository deliberately does not enforce authentication or account
 * status rules. Decisions such as whether an account is active, temporarily
 * locked, or soft-deleted belong to the service and security layers.</p>
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Retrieves a user by their unique, normalized email address.
     *
     * <p>This lookup is primarily used during authentication and account
     * management flows. The query returns the user regardless of whether
     * the account is active, locked, or soft-deleted, allowing the service
     * layer to apply the appropriate business and security rules.</p>
     *
     * @param email the normalized lowercase email address
     * @return an {@link Optional} containing the matching user when found;
     *         otherwise an empty Optional
     */
    Optional<User> findByEmail(String email);

    /**
     * Checks whether a user already exists with the specified email address.
     *
     * <p>This is typically used before creating a new account to provide a
     * clear application-level validation response. The database's unique
     * constraint on the email column remains the final protection against
     * duplicate records.</p>
     *
     * @param email the normalized lowercase email address to check
     * @return {@code true} when a matching user exists; otherwise {@code false}
     */
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select u from User u where u.email = :email")
    Optional<User> lockByEmail(@org.springframework.data.repository.query.Param("email") String email);
    boolean existsByEmail(String email);
    long countByRoleAndDeletedAtIsNull(com.student.site.student_site_backend.entity.UserRole role);
    @org.springframework.data.jpa.repository.Query("select u from User u where u.deletedAt is null and (:active is null or u.isActive = :active) and (lower(u.email) like :q or lower(coalesce(u.firstName, '')) like :q or lower(coalesce(u.lastName, '')) like :q or lower(concat(concat(coalesce(u.firstName, ''), ' '), coalesce(u.lastName, ''))) like :q)")
    org.springframework.data.domain.Page<User> searchAccounts(@org.springframework.data.repository.query.Param("active") Boolean active, @org.springframework.data.repository.query.Param("q") String q, org.springframework.data.domain.Pageable pageable);
}
