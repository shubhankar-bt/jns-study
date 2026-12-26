
package com.student.site.student_site_backend.repository;

import com.student.site.student_site_backend.entity.Post;
import com.student.site.student_site_backend.entity.PostStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;

/**
 * Repository responsible for persistence operations on Post entities.
 *
 * Public content queries enforce three visibility conditions:
 *
 * 1. The post must have the PUBLISHED status.
 * 2. The post must not be soft-deleted.
 * 3. The scheduled publication time must have been reached,
 *    or the publication timestamp must be null.
 *
 * Internal lookups must not be exposed directly through public APIs.
 */
@Repository
public interface PostRepository extends JpaRepository<Post, Long> {

    /**
     * Internal lookup for an existing, non-deleted post.
     *
     * Used for slug uniqueness validation and internal operations.
     * This method does not enforce publication visibility and must
     * not be used directly by public content endpoints.
     */
    Optional<Post> findBySlugAndDeletedAtIsNull(String slug);

    // Internal uniqueness lookup includes soft-deleted posts because slug is globally unique.
    Optional<Post> findBySlug(String slug);
    Page<Post> findByDeletedAtIsNull(Pageable pageable);
    @Query("SELECT p FROM Post p WHERE p.deletedAt IS NULL AND (:status IS NULL OR p.status = :status) AND (:category IS NULL OR p.category.id = :category) AND (LOWER(p.title) LIKE :query OR LOWER(p.slug) LIKE :query)")
    Page<Post> searchAdmin(@Param("status") PostStatus status, @Param("category") Long category, @Param("query") String query, Pageable pageable);
    long countByDeletedAtIsNull();
    long countByStatusAndDeletedAtIsNull(PostStatus status);

    /**
     * Retrieves a publicly visible post by its unique slug.
     *
     * Prevents public access to draft, archived, scheduled
     * and soft-deleted posts.
     */
    @Query("""
        SELECT p
        FROM Post p
        WHERE p.slug = :slug
          AND p.status = :status
          AND p.deletedAt IS NULL
          AND (p.publishedAt IS NULL
               OR p.publishedAt <= :currentTime)
        """)
    Optional<Post> findPublicPostBySlug(
            @Param("slug") String slug,
            @Param("status") PostStatus status,
            @Param("currentTime") Instant currentTime
    );

    /**
     * Retrieves a publicly visible post by its primary key.
     *
     * Primarily used to verify parent post visibility before
     * exposing attachment metadata or related resources.
     */
    @Query("""
        SELECT p
        FROM Post p
        WHERE p.id = :id
          AND p.status = :status
          AND p.deletedAt IS NULL
          AND (p.publishedAt IS NULL
               OR p.publishedAt <= :currentTime)
        """)
    Optional<Post> findPublicPostById(
            @Param("id") Long id,
            @Param("status") PostStatus status,
            @Param("currentTime") Instant currentTime
    );

    /**
     * Retrieves a paginated list of posts that are currently
     * eligible for public display.
     */
    @Query("""
        SELECT p
        FROM Post p
        WHERE p.status = :status
          AND p.deletedAt IS NULL
          AND (p.publishedAt IS NULL
               OR p.publishedAt <= :currentTime)
        """)
    Page<Post> findPublishedPosts(
            @Param("status") PostStatus status,
            @Param("currentTime") Instant currentTime,
            Pageable pageable
    );

    /**
     * Retrieves publicly visible posts belonging to a
     * specific category.
     */
    @Query("""
        SELECT p
        FROM Post p
        WHERE p.category.id = :categoryId
          AND p.status = :status
          AND p.deletedAt IS NULL
          AND (p.publishedAt IS NULL
               OR p.publishedAt <= :currentTime)
        """)
    Page<Post> findPublishedPostsByCategory(
            @Param("categoryId") Long categoryId,
            @Param("status") PostStatus status,
            @Param("currentTime") Instant currentTime,
            Pageable pageable
    );
    @Query("""
        SELECT p FROM Post p JOIN p.category c
        WHERE p.status = :status AND p.deletedAt IS NULL
          AND (p.publishedAt IS NULL OR p.publishedAt <= :now)
          AND (:categorySlug IS NULL OR c.slug = :categorySlug)
          AND (:search IS NULL OR LOWER(p.title) LIKE :search ESCAPE '!'
             OR LOWER(p.excerpt) LIKE :search ESCAPE '!'
             OR LOWER(p.content) LIKE :search ESCAPE '!'
             OR LOWER(c.name) LIKE :search ESCAPE '!')
        """)
    Page<Post> searchPublicPosts(@Param("status") PostStatus status,
        @Param("now") Instant now, @Param("categorySlug") String categorySlug,
        @Param("search") String search, Pageable pageable);
}
