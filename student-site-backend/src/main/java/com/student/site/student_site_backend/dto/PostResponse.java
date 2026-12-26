package com.student.site.student_site_backend.dto;

import com.student.site.student_site_backend.entity.Post;
import com.student.site.student_site_backend.entity.PostStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

/**
 * Data Transfer Object (DTO) representing a Post sent back to the client.
 *
 * <p>This structure isolates our database schema from the Next.js frontend contract.
 * By embedding a {@link CategoryResponse} inside this payload, we prevent the
 * frontend from needing to execute N+1 fetch requests to resolve category names
 * when rendering a list of posts.</p>
 */
@Getter
@Builder
public class PostResponse {

    private final Long id;
    private final String title;
    private final String slug;
    private final String content;
    private final String excerpt;
    private final PostStatus status;
    private final Instant publishedAt;
    private final Instant createdAt;
    private final Instant updatedAt;
    private final CategoryResponse category;

    /**
     * Factory method to map a JPA {@link Post} entity to its response DTO.
     *
     * @param post the persistent entity
     * @return the mapped response object
     */
    public static PostResponse fromEntity(Post post) {
        return PostResponse.builder()
                .id(post.getId())
                .title(post.getTitle())
                .slug(post.getSlug())
                .content(post.getContent())
                .excerpt(post.getExcerpt())
                .status(post.getStatus())
                .publishedAt(post.getPublishedAt())
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                // Safe because Category is mapped with optional=false (it will never be null)
                .category(CategoryResponse.fromEntity(post.getCategory()))
                .build();
    }
}