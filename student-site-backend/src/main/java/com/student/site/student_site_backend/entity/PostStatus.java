package com.student.site.student_site_backend.entity;

/**
 * Defines the publication lifecycle states for a {@link Post}.
 *
 * <p>These values map directly to the string values stored in the {@code posts}
 * database table. The database enforces these exact values using a CHECK constraint:
 * {@code CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'))}.</p>
 *
 * <p>By using an Enum, we ensure compile-time type safety across the application
 * while relying on JPA's {@code @Enumerated(EnumType.STRING)} to persist them
 * as standard strings.</p>
 */
public enum PostStatus {

    /**
     * The post is currently being written or edited and is not visible to the public,
     * regardless of its scheduled publication date.
     */
    DRAFT,

    /**
     * The post is approved for public viewing. If the {@code publishedAt} timestamp
     * is in the future, it remains hidden until that exact time is reached.
     */
    PUBLISHED,

    /**
     * The post is no longer relevant and has been removed from primary public listings,
     * but is kept for administrative or historical purposes.
     */
    ARCHIVED
}