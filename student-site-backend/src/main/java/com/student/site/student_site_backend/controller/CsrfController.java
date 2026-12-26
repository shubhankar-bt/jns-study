package com.student.site.student_site_backend.controller;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes the CSRF token required by browser-based API clients.
 *
 * The application uses HttpOnly cookies for JWT authentication.
 * Since browsers automatically attach cookies to eligible requests,
 * state-changing operations require additional CSRF protection.
 *
 * The frontend obtains the CSRF token through this endpoint
 * instead of directly accessing the CSRF cookie.
 *
 * This allows the underlying CSRF cookie to remain HttpOnly.
 */
@RestController
@RequestMapping("/api/v1/auth")
public class CsrfController {

    /**
     * Returns the current CSRF token and its associated header name.
     *
     * Accessing the token also triggers deferred CSRF token
     * generation when required by Spring Security.
     *
     * The response must not be cached because it contains
     * security-sensitive, client-specific token information.
     *
     * @param csrfToken the token resolved by Spring Security
     * @return the CSRF token response
     */
    @GetMapping("/csrf")
    public ResponseEntity<CsrfResponse> getCsrfToken(
            CsrfToken csrfToken
    ) {

        CsrfResponse response = new CsrfResponse(
                csrfToken.getHeaderName(),
                csrfToken.getParameterName(),
                csrfToken.getToken()
        );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(response);
    }

    /**
     * Represents the CSRF token information required by
     * the frontend to construct protected HTTP requests.
     *
     * @param headerName HTTP header used to submit the token
     * @param parameterName alternative request parameter name
     * @param token CSRF token exposed by the request handler
     */
    public record CsrfResponse(
            String headerName,
            String parameterName,
            String token
    ) {
    }
}
