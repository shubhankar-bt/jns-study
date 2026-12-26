package com.student.site.student_site_backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.io.Decoders;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import java.time.Instant;
import java.util.Arrays;
import java.util.Date;
import java.util.UUID;
import java.util.function.Function;

/**
 * Generates and validates short-lived JWT access tokens.
 *
 * Refresh tokens are opaque random values managed separately
 * by the authentication service and database.
 *
 * The signing key and immutable JWT parser are initialized
 * once during application startup and reused across requests.
 */
@Service
public class JwtService {

    private static final String TOKEN_TYPE_CLAIM = "token_type";
    private static final String ACCESS_TOKEN_TYPE = "access";
    private static final int MINIMUM_KEY_BYTES = 32;

    private final SecretKey signingKey;
    private final JwtParser jwtParser;

    private final String issuer;
    private final String audience;
    private final long jwtExpirationMs;
    private final long clockSkewSeconds;

    /**
     * Initializes JWT configuration and cryptographic components.
     *
     * Invalid security configuration causes application startup
     * to fail instead of producing runtime authentication errors.
     */
    public JwtService(
            @Value("${security.jwt.secret-key}")
            String secretKey,

            @Value("${security.jwt.issuer:student-site}")
            String issuer,

            @Value("${security.jwt.audience:student-site-api}")
            String audience,

            @Value("${security.jwt.access-token-expiration-ms:900000}")
            long jwtExpirationMs,

            @Value("${security.jwt.clock-skew-seconds:0}")
            long clockSkewSeconds
    ) {
        if (issuer == null || issuer.isBlank()) {
            throw new IllegalArgumentException(
                    "JWT issuer must not be blank."
            );
        }

        if (audience == null || audience.isBlank()) {
            throw new IllegalArgumentException(
                    "JWT audience must not be blank."
            );
        }

        if (jwtExpirationMs <= 0) {
            throw new IllegalArgumentException(
                    "JWT expiration must be positive."
            );
        }

        if (clockSkewSeconds < 0 || clockSkewSeconds > 60) {
            throw new IllegalArgumentException(
                    "JWT clock skew must be between 0 and 60 seconds."
            );
        }

        this.issuer = issuer;
        this.audience = audience;
        this.jwtExpirationMs = jwtExpirationMs;
        this.clockSkewSeconds = clockSkewSeconds;

        this.signingKey = initializeSigningKey(secretKey);

        // Restrict accepted signatures to HS256.
        // Validate issuer, audience and token purpose.
        this.jwtParser = Jwts.parser()
                .verifyWith(signingKey)
                .requireIssuer(issuer)
                .requireAudience(audience)
                .require(TOKEN_TYPE_CLAIM, ACCESS_TOKEN_TYPE)
                .clockSkewSeconds(clockSkewSeconds)
                .sig()
                .clear()
                .add(Jwts.SIG.HS256)
                .and()
                .build();
    }

    /**
     * Generates a signed JWT access token.
     *
     * Authorization roles are intentionally excluded because
     * the authentication filter retrieves current authorities
     * from the database.
     */
    public String generateAccessToken(UserDetails userDetails) {

        if (userDetails == null
                || userDetails.getUsername() == null
                || userDetails.getUsername().isBlank()) {

            throw new IllegalArgumentException(
                    "A valid authenticated user is required."
            );
        }

        Instant now = Instant.now();

        return Jwts.builder()
                .issuer(issuer)
                .subject(userDetails.getUsername())
                .audience()
                .add(audience)
                .and()
                .claim(TOKEN_TYPE_CLAIM, ACCESS_TOKEN_TYPE)
                .id(UUID.randomUUID().toString())
                .issuedAt(Date.from(now))
                .expiration(
                        Date.from(now.plusMillis(jwtExpirationMs))
                )
                .signWith(signingKey, Jwts.SIG.HS256)
                .compact();
    }

    /**
     * Parses an access token and validates its signature,
     * algorithm, issuer, audience, purpose and required claims.
     *
     * JJWT validates expiration and not-before constraints
     * during parsing when those claims are present.
     *
     * @throws io.jsonwebtoken.JwtException if validation fails
     * @throws IllegalArgumentException if the token is blank
     */
    public Claims parseAccessToken(String token) {

        if (token == null || token.isBlank()) {
            throw new IllegalArgumentException(
                    "Access token must not be blank."
            );
        }

        Claims claims = jwtParser
                .parseSignedClaims(token)
                .getPayload();

        validateRequiredClaims(claims);

        return claims;
    }

    /**
     * Extracts the authenticated subject from a validated token.
     *
     * Retained for compatibility with the existing JWT filter.
     */
    public String extractUsername(String token) {
        return parseAccessToken(token).getSubject();
    }

    /**
     * Extracts a claim only after validating the access token.
     */
    public <T> T extractClaim(
            String token,
            Function<Claims, T> claimsResolver
    ) {
        return claimsResolver.apply(parseAccessToken(token));
    }

    /**
     * Compatibility method for the existing authentication filter.
     *
     * Invalid JWTs throw a JwtException during parsing.
     * Account status validation belongs to the authentication filter.
     */
    public boolean isTokenValid(
            String token,
            UserDetails userDetails
    ) {
        Claims claims = parseAccessToken(token);

        return belongsToUser(claims, userDetails);
    }

    /**
     * Compares already validated claims with the current user.
     *
     * Callers must obtain claims through parseAccessToken().
     * This method does not independently verify signatures.
     *
     * Allows the authentication filter to avoid parsing
     * the same JWT multiple times.
     */
    public boolean belongsToUser(
            Claims claims,
            UserDetails userDetails
    ) {
        return claims != null
                && userDetails != null
                && claims.getSubject() != null
                && claims.getSubject()
                .equals(userDetails.getUsername());
    }

    /**
     * Enforces mandatory claims and timestamp consistency.
     */
    private void validateRequiredClaims(Claims claims) {

        String subject = claims.getSubject();
        String tokenId = claims.getId();

        Date issuedAt = claims.getIssuedAt();
        Date expiration = claims.getExpiration();

        if (subject == null || subject.isBlank()) {
            throw new MalformedJwtException(
                    "JWT subject is missing."
            );
        }

        if (tokenId == null || tokenId.isBlank()) {
            throw new MalformedJwtException(
                    "JWT identifier is missing."
            );
        }

        if (issuedAt == null || expiration == null) {
            throw new MalformedJwtException(
                    "JWT timestamps are missing."
            );
        }

        Instant issued = issuedAt.toInstant();
        Instant expires = expiration.toInstant();

        Instant latestAllowedIssuance =
                Instant.now().plusSeconds(clockSkewSeconds);

        if (issued.isAfter(latestAllowedIssuance)) {
            throw new MalformedJwtException(
                    "JWT issuance time is in the future."
            );
        }

        if (!expires.isAfter(issued)) {
            throw new MalformedJwtException(
                    "JWT expiration must follow issuance."
            );
        }

        if (expires.isAfter(issued.plusMillis(jwtExpirationMs))) {
            throw new MalformedJwtException(
                    "JWT lifetime exceeds the configured limit."
            );
        }
    }

    /**
     * Decodes the configured Base64 secret and constructs
     * an explicit HMAC-SHA256 signing key.
     *
     * HS256 requires at least 256 bits of key material.
     */
    private SecretKey initializeSigningKey(String secretKey) {

        if (secretKey == null || secretKey.isBlank()) {
            throw new IllegalArgumentException(
                    "JWT signing secret must not be blank."
            );
        }

        byte[] keyBytes = Decoders.BASE64.decode(secretKey);

        try {
            if (keyBytes.length < MINIMUM_KEY_BYTES) {
                throw new IllegalArgumentException(
                        "JWT signing secret must contain at least 256 bits."
                );
            }

            return new SecretKeySpec(
                    keyBytes,
                    "HmacSHA256"
            );

        } finally {
            Arrays.fill(keyBytes, (byte) 0);
        }
    }
}
