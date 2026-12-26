package com.student.site.student_site_backend.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

/**
 * Standardized response wrapper used by the REST API.
 *
 * <p>This class provides a consistent response structure for successful and
 * unsuccessful operations, allowing the Next.js frontend to process API
 * responses using a predictable format.</p>
 *
 * <p>Fields with {@code null} values are omitted from the serialized JSON
 * response. For example, a successful response without errors will not
 * contain an {@code errors} field.</p>
 *
 * @param <T> type of the response payload
 */
@Getter
@Builder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    /**
     * Indicates whether the requested operation completed successfully.
     */
    private final boolean success;

    /**
     * Human-readable message describing the result of the operation.
     */
    private final String message;

    /**
     * Response payload returned when the operation succeeds.
     *
     * <p>This field may be {@code null} for operations that do not return
     * data or when the operation fails.</p>
     */
    private final T data;

    /**
     * Structured details describing validation or business errors.
     *
     * <p>The value may contain a string, collection, or map of field-level
     * validation messages depending on the type of error.</p>
     */
    private final Object errors;

    /**
     * Timestamp at which the response was created.
     */
    private final Instant timestamp;

    /**
     * Creates a successful response without a data payload.
     *
     * @param message message describing the successful operation
     * @param <T> response payload type
     * @return successful API response
     */
    public static <T> ApiResponse<T> success(String message) {
        return ApiResponse.<T>builder()
                .success(true)
                .message(message)
                .timestamp(Instant.now())
                .build();
    }

    /**
     * Creates a successful response containing a data payload.
     *
     * @param message message describing the successful operation
     * @param data response payload
     * @param <T> response payload type
     * @return successful API response containing the supplied data
     */
    public static <T> ApiResponse<T> success(String message, T data) {
        return ApiResponse.<T>builder()
                .success(true)
                .message(message)
                .data(data)
                .timestamp(Instant.now())
                .build();
    }

    /**
     * Creates an unsuccessful response containing structured error details.
     *
     * @param message high-level description of the failure
     * @param errors structured validation or business error details
     * @param <T> response payload type
     * @return unsuccessful API response
     */
    public static <T> ApiResponse<T> error(String message, Object errors) {
        return ApiResponse.<T>builder()
                .success(false)
                .message(message)
                .errors(errors)
                .timestamp(Instant.now())
                .build();
    }
}