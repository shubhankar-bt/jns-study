
package com.student.site.student_site_backend.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpCookie;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

/**
 * Utility for generating and clearing authentication cookies.
 *
 * HttpOnly cookies prevent JavaScript from directly reading
 * authentication tokens. HTTPS and appropriate CSRF protection
 * are also required for secure production deployments.
 */
@Component
public class CookieUtil {

    // Cookie names
    public static final String ACCESS_TOKEN_COOKIE_NAME =
            "access_token";

    public static final String REFRESH_TOKEN_COOKIE_NAME =
            "refresh_token";

    // Cookie paths
    public static final String ACCESS_TOKEN_COOKIE_PATH =
            "/";

    public static final String REFRESH_TOKEN_COOKIE_PATH =
            "/api/v1/auth";

    // Retained temporarily to remove previously issued cookies.
    public static final String LEGACY_REFRESH_TOKEN_COOKIE_PATH =
            "/api/v1/auth/refresh";

    @Value("${security.jwt.access-token-expiration-ms:900000}")
    private long accessTokenExpirationMs;

    @Value("${security.jwt.refresh-token-expiration-ms:604800000}")
    private long refreshTokenExpirationMs;

    @Value("${security.cookie.secure:false}")
    private boolean secureCookies;

    /**
     * Creates the short-lived JWT access token cookie.
     */
    public HttpCookie createAccessTokenCookie(String token) {

        return ResponseCookie
                .from(ACCESS_TOKEN_COOKIE_NAME, token)
                .maxAge(accessTokenExpirationMs / 1000)
                .httpOnly(true)
                .secure(secureCookies)
                .path(ACCESS_TOKEN_COOKIE_PATH)
                .sameSite("Lax")
                .build();
    }

    /**
     * Creates the long-lived refresh token cookie.
     *
     * Scoped to authentication endpoints so that both
     * refresh and logout receive the token.
     */
    public HttpCookie createRefreshTokenCookie(String token) {

        return ResponseCookie
                .from(REFRESH_TOKEN_COOKIE_NAME, token)
                .maxAge(refreshTokenExpirationMs / 1000)
                .httpOnly(true)
                .secure(secureCookies)
                .path(REFRESH_TOKEN_COOKIE_PATH)
                .sameSite("Lax")
                .build();
    }

    /**
     * Creates an expired cookie to remove an existing cookie
     * with the specified name and path.
     */
    public HttpCookie createCleanCookie(
            String cookieName,
            String path
    ) {

        return ResponseCookie
                .from(cookieName, "")
                .maxAge(0)
                .httpOnly(true)
                .secure(secureCookies)
                .path(path)
                .sameSite("Lax")
                .build();
    }

    /**
     * Clears the access token cookie.
     */
    public HttpCookie clearAccessTokenCookie() {

        return createCleanCookie(
                ACCESS_TOKEN_COOKIE_NAME,
                ACCESS_TOKEN_COOKIE_PATH
        );
    }

    /**
     * Clears the current refresh token cookie.
     */
    public HttpCookie clearRefreshTokenCookie() {

        return createCleanCookie(
                REFRESH_TOKEN_COOKIE_NAME,
                REFRESH_TOKEN_COOKIE_PATH
        );
    }

    /**
     * Clears refresh cookies issued using the previous path.
     */
    public HttpCookie clearLegacyRefreshTokenCookie() {

        return createCleanCookie(
                REFRESH_TOKEN_COOKIE_NAME,
                LEGACY_REFRESH_TOKEN_COOKIE_PATH
        );
    }
}
