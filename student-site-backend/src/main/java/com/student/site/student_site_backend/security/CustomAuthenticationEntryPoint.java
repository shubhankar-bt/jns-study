package com.student.site.student_site_backend.security;

import tools.jackson.databind.json.JsonMapper;
import com.student.site.student_site_backend.dto.ApiResponse;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Handles authentication failures that occur within the Spring Security
 * filter chain.
 *
 * <p>When an unauthenticated user attempts to access a protected resource,
 * or when a JWT token is missing/invalid, Spring Security invokes this
 * component rather than reaching the controller layer.</p>
 *
 * <p>This entry point ensures that such failures are returned to the client
 * using the application's standardized {@link ApiResponse} JSON format,
 * preventing Spring's default behavior of returning empty responses or
 * HTML error pages.</p>
 */
@Component
public class CustomAuthenticationEntryPoint implements AuthenticationEntryPoint {

    private static final Logger logger = LoggerFactory.getLogger(CustomAuthenticationEntryPoint.class);
    private final JsonMapper jsonMapper;

    /**
     * Creates the entry point with the application's configured Jackson 3 JsonMapper.
     *
     * @param jsonMapper mapper used to serialize the response object to JSON
     */
    public CustomAuthenticationEntryPoint(JsonMapper jsonMapper) {
        this.jsonMapper = jsonMapper;
    }

    /**
     * Commences an authentication scheme by responding with a 401 Unauthorized
     * status and a standardized JSON error payload.
     *
     * @param request that resulted in an AuthenticationException
     * @param response so that the user agent can begin authentication
     * @param authException that caused the invocation
     * @throws IOException if an input or output exception occurs
     * @throws ServletException if a servlet exception occurs
     */
    @Override
    public void commence(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException authException
    ) throws IOException, ServletException {

        logger.debug("Unauthenticated access attempt to {}: {}", request.getRequestURI(), authException.getMessage());

        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        ApiResponse<Void> apiResponse = ApiResponse.error("Authentication required to access this resource", null);

        jsonMapper.writeValue(response.getOutputStream(), apiResponse);
    }
}