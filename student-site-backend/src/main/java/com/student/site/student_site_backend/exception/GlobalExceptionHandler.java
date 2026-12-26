package com.student.site.student_site_backend.exception;

import com.student.site.student_site_backend.dto.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

/**
 * Centralized exception handling for REST controllers.
 *
 * <p>This advice converts application and validation exceptions into the
 * standardized {@link ApiResponse} structure used by the REST API.</p>
 *
 * <p>Exceptions raised inside Spring Security's filter chain are handled by
 * dedicated security components such as an {@code AuthenticationEntryPoint}
 * and {@code AccessDeniedHandler}, because those failures can occur before
 * request processing reaches a controller.</p>
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /**
     * Handles request-body validation failures.
     *
     * <p>Field-level validation errors are collected into a map so the
     * frontend can associate each message with the corresponding form field.</p>
     *
     * @param exception validation exception raised during request binding
     * @return HTTP 400 response containing field-level validation errors
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidationException(
            MethodArgumentNotValidException exception
    ) {
        Map<String, String> fieldErrors = new HashMap<>();

        for (FieldError error : exception.getBindingResult().getFieldErrors()) {
            fieldErrors.put(
                    error.getField(),
                    error.getDefaultMessage()
            );
        }

        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error("Validation failed", fieldErrors));
    }

    /**
     * Handles authentication failures raised during controller-level
     * authentication operations.
     *
     * <p>The actual authentication-entry-point handling for failures occurring
     * inside the Spring Security filter chain will be configured separately.</p>
     *
     * @param exception authentication failure
     * @return HTTP 401 response with a generic authentication error
     */
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadCredentialsException(
            BadCredentialsException exception
    ) {
        logger.debug("Authentication failed: {}", exception.getMessage());

        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Invalid email or password", null));
    }

    /**
     * Handles authentication attempts against temporarily locked accounts.
     *
     * @param exception locked-account authentication failure
     * @return HTTP 401 response indicating that the account is temporarily locked
     */
    @ExceptionHandler(LockedException.class)
    public ResponseEntity<ApiResponse<Void>> handleLockedException(
            LockedException exception
    ) {
        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error(
                        "Account is temporarily locked due to multiple failed login attempts",
                        null
                ));
    }

    /**
     * Handles authorization failures raised during controller processing.
     *
     * <p>Spring Security filter-chain authorization failures will eventually
     * be handled by a dedicated {@code AccessDeniedHandler}.</p>
     *
     * @param exception authorization failure
     * @return HTTP 403 response indicating insufficient permissions
     */
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDeniedException(
            AccessDeniedException exception
    ) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error(
                        "You do not have permission to access this resource",
                        null
                ));
    }

    /**
     * Handles requests for application resources that do not exist.
     *
     * @param exception resource-not-found exception
     * @return HTTP 404 response describing the missing resource
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleResourceNotFoundException(
            ResourceNotFoundException exception
    ) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(exception.getMessage(), null));
    }

    /**
     * Handles unexpected exceptions that are not explicitly handled elsewhere.
     *
     * <p>The complete exception is logged server-side for diagnostics, while
     * the client receives only a generic message to avoid exposing internal
     * implementation details.</p>
     *
     * @param exception unexpected application exception
     * @return HTTP 500 response with a generic error message
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> invalidArgument(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(ApiResponse.error("Invalid request", null));
    }
    @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResponse<Void>> oversizedUpload() {
        return ResponseEntity.status(413).body(ApiResponse.error("PDF must not exceed 20 MB", null));
    }
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleAllOtherExceptions(
            Exception exception
    ) {
        logger.error("Unhandled exception occurred", exception);

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error(
                        "An unexpected internal server error occurred",
                        null
                ));
    }
}