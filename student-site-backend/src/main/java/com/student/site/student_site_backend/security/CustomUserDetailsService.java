package com.student.site.student_site_backend.security;

import com.student.site.student_site_backend.entity.User;
import com.student.site.student_site_backend.repository.UserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Collections;
import java.util.Locale;

/**
 * Loads application users for Spring Security authentication.
 *
 * <p>This service acts as the adapter between the application's
 * {@link User} entity and Spring Security's {@link UserDetails} model.</p>
 *
 * <p>Email addresses are used as usernames. The service also exposes the
 * application's account state to Spring Security, including whether the
 * account is active, soft-deleted, or temporarily locked.</p>
 */
@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    /**
     * Creates the user-details service with the required user repository.
     *
     * @param userRepository repository used to retrieve users from PostgreSQL
     */
    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Loads a user using their normalized email address.
     *
     * <p>Spring Security invokes this method when username/password
     * authentication requires the user's stored credentials and account
     * state. The same service is also used by the JWT authentication filter
     * when reconstructing authentication from an access token.</p>
     *
     * @param username the email address supplied as the username
     * @return Spring Security's representation of the application user
     * @throws UsernameNotFoundException when no matching active user exists
     */
    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        String normalizedEmail = username.toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found")
                );

        /*
         * A soft-deleted account must never become authenticated.
         * Treating it as unavailable here ensures this rule applies to
         * every authentication path rather than only to /users/me.
         */
        if (user.getDeletedAt() != null) {
            throw new UsernameNotFoundException("User not found");
        }

        /*
         * Determine whether the temporary account lock is still active.
         * Expired locks are treated as unlocked without modifying the
         * database during authentication.
         */
        boolean isAccountNonLocked = true;

        if (user.getLockedUntil() != null
                && user.getLockedUntil().isAfter(Instant.now())) {
            isAccountNonLocked = false;
        }

        /*
         * Our UserRole enum already contains Spring Security's ROLE_
         * prefix, so the enum value can be exposed directly as a
         * SimpleGrantedAuthority.
         */
        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPasswordHash())
                .authorities(
                        Collections.singletonList(
                                new SimpleGrantedAuthority(user.getRole().name())
                        )
                )
                .disabled(!Boolean.TRUE.equals(user.getIsActive()))
                .accountExpired(false)
                .accountLocked(!isAccountNonLocked)
                .credentialsExpired(false)
                .build();
    }
}