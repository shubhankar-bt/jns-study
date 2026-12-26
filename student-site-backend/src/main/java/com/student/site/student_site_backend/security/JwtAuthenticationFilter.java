
package com.student.site.student_site_backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

import java.io.IOException;

/**
 * Establishes stateless Spring Security authentication using
 * a JWT access token stored in an HttpOnly cookie.
 *
 * Authentication requires:
 *
 * 1. A cryptographically valid access token.
 * 2. An existing user account.
 * 3. A token subject matching the current user.
 * 4. An active, unlocked and non-expired account.
 * 5. Non-expired user credentials.
 *
 * Authorization authorities are loaded from the database
 * rather than trusted from historical JWT claims.
 *
 * Invalid tokens and unavailable user accounts are treated
 * as unauthenticated requests. Spring Security subsequently
 * determines whether the requested endpoint permits access.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    /**
     * Initializes the filter with its authentication dependencies.
     *
     * @param jwtService service responsible for JWT validation
     * @param userDetailsService service responsible for loading
     *                           current user authentication details
     */
    public JwtAuthenticationFilter(
            JwtService jwtService,
            CustomUserDetailsService userDetailsService
    ) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    /**
     * Processes the access-token cookie and establishes authentication
     * only when both the token and current account state are valid.
     *
     * The JWT is parsed exactly once during authentication.
     *
     * Missing or invalid authentication does not directly terminate
     * the request. Public endpoints remain accessible, while protected
     * endpoints are enforced by Spring Security authorization rules.
     */
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        /*
         * Preserve authentication established by an earlier
         * trusted authentication mechanism.
         */
        if (SecurityContextHolder.getContext()
                .getAuthentication() != null) {

            filterChain.doFilter(request, response);
            return;
        }

        Cookie accessTokenCookie = WebUtils.getCookie(
                request,
                CookieUtil.ACCESS_TOKEN_COOKIE_NAME
        );

        /*
         * Requests without an access token continue without
         * JWT authentication.
         */
        if (accessTokenCookie == null
                || accessTokenCookie.getValue() == null
                || accessTokenCookie.getValue().isBlank()) {

            filterChain.doFilter(request, response);
            return;
        }

        String jwt = accessTokenCookie.getValue();

        authenticateAccessToken(jwt, request);

        /*
         * Continue outside authentication exception handling.
         *
         * Exceptions originating from downstream filters or
         * controllers must not be mistaken for JWT failures.
         */
        filterChain.doFilter(request, response);
    }

    /**
     * Validates the access token and reconstructs authentication
     * using the user's current database account state.
     */
    private void authenticateAccessToken(
            String jwt,
            HttpServletRequest request
    ) {

        final Claims claims;

        try {
            /*
             * Perform signature verification, algorithm validation,
             * issuer validation, audience validation, expiration
             * validation and mandatory claim checks in one operation.
             */
            claims = jwtService.parseAccessToken(jwt);

        } catch (JwtException | IllegalArgumentException exception) {

            /*
             * Malformed, expired, tampered or otherwise invalid
             * access tokens must not establish authentication.
             */
            SecurityContextHolder.clearContext();
            return;
        }

        final UserDetails userDetails;

        try {
            /*
             * Retrieve the current user and current authorities
             * from the database.
             */
            userDetails = userDetailsService.loadUserByUsername(
                    claims.getSubject()
            );

        } catch (UsernameNotFoundException exception) {

            /*
             * Nonexistent and soft-deleted accounts are treated
             * as unauthenticated.
             */
            SecurityContextHolder.clearContext();
            return;
        }

        /*
         * Ensure the verified token belongs to the loaded user.
         *
         * This comparison does not parse or verify the JWT again.
         */
        if (!jwtService.belongsToUser(claims, userDetails)) {

            SecurityContextHolder.clearContext();
            return;
        }

        /*
         * A valid JWT alone is insufficient for authentication.
         *
         * Current account restrictions must be enforced even
         * when the access token has not yet expired.
         */
        if (!isAccountEligibleForAuthentication(userDetails)) {

            SecurityContextHolder.clearContext();
            return;
        }

        /*
         * Establish authentication using current database
         * authorities, not historical token claims.
         */
        UsernamePasswordAuthenticationToken authentication =
                UsernamePasswordAuthenticationToken.authenticated(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );

        authentication.setDetails(
                new WebAuthenticationDetailsSource()
                        .buildDetails(request)
        );

        /*
         * Create a fresh SecurityContext for the authenticated
         * request rather than modifying a potentially shared context.
         */
        SecurityContext securityContext =
                SecurityContextHolder.createEmptyContext();

        securityContext.setAuthentication(authentication);

        SecurityContextHolder.setContext(securityContext);
    }

    /**
     * Determines whether the user's current account state
     * permits authentication.
     *
     * These checks are required because manually establishing
     * JWT authentication bypasses the account-status validation
     * performed by username/password authentication providers.
     *
     * @param userDetails current database-backed user details
     * @return true only when all account-status checks pass
     */
    private boolean isAccountEligibleForAuthentication(
            UserDetails userDetails
    ) {
        return userDetails.isEnabled()
                && userDetails.isAccountNonLocked()
                && userDetails.isAccountNonExpired()
                && userDetails.isCredentialsNonExpired();
    }
}
