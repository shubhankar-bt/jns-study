package com.student.site.student_site_backend.exception;

/**
 * Exception thrown when a requested application resource cannot be found.
 *
 * <p>This exception is intended for domain resources such as users, posts,
 * categories, and attachments. The {@link GlobalExceptionHandler} converts
 * it into a standardized HTTP 404 Not Found response.</p>
 */
public class ResourceNotFoundException extends RuntimeException {

    /**
     * Creates a resource-not-found exception with the supplied message.
     *
     * @param message description of the resource that could not be found
     */
    public ResourceNotFoundException(String message) {
        super(message);
    }
}