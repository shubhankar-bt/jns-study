package com.student.site.student_site_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Represents a content taxonomy classification stored in the {@code categories} table.
 *
 * <p>Categories logically group posts (e.g., "Current Affairs", "Study Materials").
 * The relationship between Posts and Categories is Many-to-One, meaning
 * a post belongs to exactly one category in the initial release.</p>
 *
 * <p>The database schema is strictly managed by PostgreSQL scripts.
 * Hibernate is configured with {@code ddl-auto=validate}.</p>
 */
@Entity
@Table(name = "categories")
@Getter
@Setter
@NoArgsConstructor
public class Category {

    /**
     * Unique identifier of the category.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    /**
     * Display name of the category shown to users and administrators.
     */
    @Column(name = "name", nullable = false, length = 100)
    private String name;

    /**
     * URL-friendly identifier for the category.
     *
     * <p>Slugs are unique and constrained to lowercase by the database.
     * They are heavily utilized by the Next.js frontend for SEO routing.</p>
     */
    @Column(name = "slug", nullable = false, unique = true, length = 120)
    private String slug;
}