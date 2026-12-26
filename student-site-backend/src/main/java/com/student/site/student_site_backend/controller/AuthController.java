
package com.student.site.student_site_backend.controller;

import com.student.site.student_site_backend.dto.LoginRequest;
import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.security.CookieUtil;
import com.student.site.student_site_backend.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

/**
 * REST endpoints for authentication and session management.
 *
 * All authentication and CSRF cookie headers are returned through
 * ResponseEntity to avoid conflicting response-header handling.
 *
 * CSRF token generation and request validation remain managed
 * by Spring Security.
 */
@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private static final String CSRF_COOKIE_NAME = "XSRF-TOKEN";

    private final AuthService authService;
    private final CookieUtil cookieUtil;

    public AuthController(
            AuthService authService,
            CookieUtil cookieUtil
    ) {
        this.authService = authService;
        this.cookieUtil = cookieUtil;
    }

    /**
     * Authenticates the user and establishes a new session.
     *
     * The pre-authentication CSRF cookie is cleared after
     * successful authentication.
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Void>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest servletRequest
    ) {

        AuthService.TokenPair tokens = authService.login(request);

        HttpHeaders headers = createAuthenticationHeaders(tokens);

        // Clear the pre-authentication CSRF cookie.
        addCsrfCookieCleanupHeader(headers, servletRequest);

        return ResponseEntity.ok()
                .headers(headers)
                .body(ApiResponse.success(
                        "Authentication successful"
                ));
    }

    /**
     * Refreshes the authenticated session.
     *
     * Successful refresh operations retain the existing CSRF
     * cookie. Invalid refresh sessions clear all session cookies.
     */
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<Void>> refreshSession(
            @CookieValue(
                    name = CookieUtil.REFRESH_TOKEN_COOKIE_NAME,
                    required = false
            ) String refreshToken,
            HttpServletRequest servletRequest
    ) {

        if (refreshToken == null || refreshToken.isBlank()) {
            return clearCookiesAndDeny(servletRequest);
        }

        return authService.refreshSession(refreshToken)
                .map(tokens -> ResponseEntity.ok()
                        .headers(createAuthenticationHeaders(tokens))
                        .body(ApiResponse.<Void>success(
                                "Session refreshed successfully"
                        )))
                .orElseGet(() ->
                        clearCookiesAndDeny(servletRequest)
                );
    }

    /**
     * Revokes the current refresh session and clears
     * authentication and CSRF cookies.
     */
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @CookieValue(
                    name = CookieUtil.REFRESH_TOKEN_COOKIE_NAME,
                    required = false
            ) String refreshToken,
            HttpServletRequest servletRequest
    ) {

        authService.logout(refreshToken);

        return ResponseEntity.ok()
                .headers(createCookieCleanupHeaders(servletRequest))
                .body(ApiResponse.success(
                        "Logged out successfully"
                ));
    }

    /**
     * Issues authentication cookies and removes cookies
     * issued under the previous refresh-token path.
     *
     * This method intentionally does not clear the CSRF cookie,
     * because it is also used during successful session refresh.
     */
    private HttpHeaders createAuthenticationHeaders(
            AuthService.TokenPair tokens
    ) {

        HttpHeaders headers = new HttpHeaders();

        headers.add(
                HttpHeaders.SET_COOKIE,
                cookieUtil.clearLegacyRefreshTokenCookie().toString()
        );

        headers.add(
                HttpHeaders.SET_COOKIE,
                cookieUtil.createAccessTokenCookie(
                        tokens.accessToken()
                ).toString()
        );

        headers.add(
                HttpHeaders.SET_COOKIE,
                cookieUtil.createRefreshTokenCookie(
                        tokens.rawRefreshToken()
                ).toString()
        );

        return headers;
    }

    /**
     * Clears access, refresh, legacy refresh and CSRF cookies.
     *
     * All deletion instructions are included in the same
     * ResponseEntity header collection.
     */
    private HttpHeaders createCookieCleanupHeaders(
            HttpServletRequest request
    ) {

        HttpHeaders headers = new HttpHeaders();

        headers.add(
                HttpHeaders.SET_COOKIE,
                cookieUtil.clearAccessTokenCookie().toString()
        );

        headers.add(
                HttpHeaders.SET_COOKIE,
                cookieUtil.clearRefreshTokenCookie().toString()
        );

        headers.add(
                HttpHeaders.SET_COOKIE,
                cookieUtil.clearLegacyRefreshTokenCookie().toString()
        );

        addCsrfCookieCleanupHeader(headers, request);

        return headers;
    }

    /**
     * Adds an expired CSRF cookie to the response headers.
     *
     * Cookie attributes must remain consistent with the
     * CookieCsrfTokenRepository configured in SecurityConfig.
     *
     * Max-Age=0 instructs the browser to delete the cookie.
     */
    private void addCsrfCookieCleanupHeader(
            HttpHeaders headers,
            HttpServletRequest request
    ) {

        ResponseCookie expiredCsrfCookie = ResponseCookie
                .from(CSRF_COOKIE_NAME, "")
                .httpOnly(true)
                .secure(request.isSecure())
                .sameSite("Lax")
                .path("/")
                .maxAge(Duration.ZERO)
                .build();

        headers.add(
                HttpHeaders.SET_COOKIE,
                expiredCsrfCookie.toString()
        );
    }

    /**
     * Clears all session cookies when the refresh session
     * is missing, invalid, revoked or expired.
     */
    private ResponseEntity<ApiResponse<Void>> clearCookiesAndDeny(
            HttpServletRequest request
    ) {

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .headers(createCookieCleanupHeaders(request))
                .body(ApiResponse.error(
                        "Invalid or expired refresh session",
                        null
                ));
    }
}
