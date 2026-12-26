package com.student.site.student_site_backend.service;

import com.student.site.student_site_backend.dto.LoginRequest;
import com.student.site.student_site_backend.entity.RefreshToken;
import com.student.site.student_site_backend.entity.User;
import com.student.site.student_site_backend.repository.RefreshTokenRepository;
import com.student.site.student_site_backend.repository.UserRepository;
import com.student.site.student_site_backend.security.CustomUserDetailsService;
import com.student.site.student_site_backend.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.Optional;

/**
 * Orchestrates the business logic for user authentication and session management.
 *
 * <p>This service handles login credential verification, cryptographic hashing
 * of refresh tokens, database persistence of sessions, and token revocation
 * during the logout flow.</p>
 */
@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;

    @Value("${security.jwt.refresh-token-expiration-ms:604800000}")
    private long refreshTokenExpirationMs;

    public AuthService(
            AuthenticationManager authenticationManager,
            CustomUserDetailsService userDetailsService,
            JwtService jwtService,
            RefreshTokenRepository refreshTokenRepository,
            UserRepository userRepository
    ) {
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
        this.refreshTokenRepository = refreshTokenRepository;
        this.userRepository = userRepository;
    }

    /**
     * Internal record to hold both tokens so they can be passed back to the controller.
     */
    public record TokenPair(String accessToken, String rawRefreshToken) {}

    /**
     * Authenticates a user and establishes a new session.
     *
     * <p>If authentication succeeds, the user's failed login attempts are reset.
     * The raw refresh token is returned to be packaged into a cookie, while only
     * its SHA-256 hash is saved to the database to prevent token theft if the
     * database is compromised.</p>
     *
     * @param request the validated login credentials
     * @return a {@link TokenPair} containing the access and raw refresh tokens
     */
    @Transactional
    public TokenPair login(LoginRequest request) {
        if (request.getPassword().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new org.springframework.security.authentication.BadCredentialsException("Invalid email or password");
        }
        // 1. Verify credentials against the database.
        // If the user is locked or disabled, CustomUserDetailsService will throw an exception here.
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().toLowerCase(Locale.ROOT), request.getPassword())
        );

        // 2. Load the authenticated user
        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        User user = userRepository.findByEmail(request.getEmail().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new IllegalStateException("User not found after authentication"));

        // 3. Reset failed login attempts and locks on successful login
        if (user.getFailedLoginAttempts() > 0 || user.getLockedUntil() != null) {
            user.setFailedLoginAttempts(0);
            user.setLockedUntil(null);
            userRepository.save(user);
        }

        // 4. Generate the short-lived JWT Access Token
        String accessToken = jwtService.generateAccessToken(userDetails);

        // 5. Generate and store the long-lived Refresh Token
        String rawRefreshToken = generateSecureRandomToken();
        String tokenHash = hashToken(rawRefreshToken);

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(tokenHash);
        refreshToken.setExpiresAt(Instant.now().plusMillis(refreshTokenExpirationMs));

        refreshTokenRepository.save(refreshToken);

        return new TokenPair(accessToken, rawRefreshToken);
    }

    /**
     * Processes a refresh token to issue a new authentication session.
     *
     * <p>Validates the incoming raw refresh token against the hashed version
     * in the database. If valid, the old token is revoked (implementing token
     * rotation) and a new pair is issued.</p>
     *
     * @param rawRefreshToken the raw token string from the HttpOnly cookie
     * @return a new {@link TokenPair}, or empty if the token is invalid/revoked
     */
    @Transactional
    public Optional<TokenPair> refreshSession(String rawRefreshToken) {

        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return Optional.empty();
        }

        String tokenHash = hashToken(rawRefreshToken);

        return refreshTokenRepository
                .findByTokenHashForUpdate(tokenHash)
                .filter(token -> token.getRevokedAt() == null)
                .filter(token ->
                        token.getExpiresAt().isAfter(Instant.now())
                )
                .flatMap(token -> {

                    User user = token.getUser();

                    if (user.getDeletedAt() != null || !Boolean.TRUE.equals(user.getIsActive())) {
                        return Optional.empty();
                    }

                    UserDetails userDetails =
                            userDetailsService.loadUserByUsername(
                                    user.getEmail()
                            );

                    if (!userDetails.isEnabled()
                            || !userDetails.isAccountNonLocked()
                            || !userDetails.isAccountNonExpired()
                            || !userDetails.isCredentialsNonExpired()) {

                        return Optional.empty();
                    }

                    Instant now = Instant.now();

                    // Revoke the existing refresh token.
                    token.setLastUsedAt(now);
                    token.setRevokedAt(now);

                    refreshTokenRepository.save(token);

                    // Generate the new access token.
                    String newAccessToken =
                            jwtService.generateAccessToken(userDetails);

                    // Generate the new refresh token.
                    String newRawRefreshToken =
                            generateSecureRandomToken();

                    String newHash =
                            hashToken(newRawRefreshToken);

                    // Persist the new refresh session.
                    RefreshToken newRefreshToken =
                            new RefreshToken();

                    newRefreshToken.setUser(user);
                    newRefreshToken.setTokenHash(newHash);
                    newRefreshToken.setExpiresAt(
                            now.plusMillis(refreshTokenExpirationMs)
                    );

                    refreshTokenRepository.save(newRefreshToken);

                    return Optional.of(
                            new TokenPair(
                                    newAccessToken,
                                    newRawRefreshToken
                            )
                    );
                });
    }


    /**
     * Revokes a specific refresh token, effectively terminating the session.
     *
     * @param rawRefreshToken the raw token string from the HttpOnly cookie
     */
    @Transactional
    public void logout(String rawRefreshToken) {

        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }

        String tokenHash = hashToken(rawRefreshToken);

        refreshTokenRepository
                .findByTokenHashForUpdate(tokenHash)
                .ifPresent(token -> {

                    if (token.getRevokedAt() == null) {

                        token.setRevokedAt(Instant.now());

                        refreshTokenRepository.save(token);
                    }
                });
    }

    /**
     * Generates a 64-character, cryptographically secure random string.
     */
    private String generateSecureRandomToken() {
        SecureRandom secureRandom = new SecureRandom();
        byte[] randomBytes = new byte[48]; // 48 bytes -> 64 base64 chars
        secureRandom.nextBytes(randomBytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }

    /**
     * Computes the SHA-256 hash of a raw token string for secure database storage.
     */
    private String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hashBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm not found", e);
        }
    }
}