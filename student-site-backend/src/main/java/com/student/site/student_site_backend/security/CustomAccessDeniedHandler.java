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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Handles authorization failures that occur within the Spring Security
 * filter chain.
 *
 * <p>When an authenticated user attempts to access a resource that requires
 * privileges they do not possess (e.g., a student accessing an admin route),
 * Spring Security intercepts the request and invokes this component.</p>
 *
 * <p>This handler guarantees that authorization failures are translated into
 * the application's standardized {@link ApiResponse} JSON format.</p>
 */
@Component
public class CustomAccessDeniedHandler implements AccessDeniedHandler {

    private static final Logger logger = LoggerFactory.getLogger(CustomAccessDeniedHandler.class);
    private final JsonMapper jsonMapper;

    /**
     * Creates the access denied handler with the application's configured
     * Jackson 3 JsonMapper.
     *
     * @param jsonMapper mapper used to serialize the response object to JSON
     */
    public CustomAccessDeniedHandler(JsonMapper jsonMapper) {
        this.jsonMapper = jsonMapper;
    }

    /**
     * Handles an access denied failure by responding with a 403 Forbidden
     * status and a standardized JSON error payload.
     *
     * @param request that resulted in an AccessDeniedException
     * @param response so that the user agent can be advised of the failure
     * @param accessDeniedException that caused the invocation
     * @throws IOException if an input or output exception occurs
     * @throws ServletException if a servlet exception occurs
     */
    @Override
    public void handle(
            HttpServletRequest request,
            HttpServletResponse response,
            AccessDeniedException accessDeniedException
    ) throws IOException, ServletException {

        logger.debug("Access denied for URI {}: {}", request.getRequestURI(), accessDeniedException.getMessage());

        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        ApiResponse<Void> apiResponse = ApiResponse.error("You do not have permission to access this resource", null);

        jsonMapper.writeValue(response.getOutputStream(), apiResponse);
    }
}