package com.student.site.student_site_backend.entity;

/**
 * Defines the authorization roles available within the application.
 *
 * <p>These roles map directly to the string values stored in the {@code users}
 * database table. They are explicitly prefixed with {@code ROLE_} to integrate
 * seamlessly with Spring Security's default role-based authorization mechanism.
 * When evaluating {@code hasRole('ADMIN')}, Spring Security automatically
 * prepends the prefix to match these definitions.</p>
 */
public enum UserRole {

    /**
     * Administrator role with full access to the CMS, content management,
     * and system configuration.
     */
    ROLE_ADMIN,

    /**
     * Standard student role with access to public and potentially future
     * premium educational content, mock tests, and bookmarks.
     */
    ROLE_STUDENT
}