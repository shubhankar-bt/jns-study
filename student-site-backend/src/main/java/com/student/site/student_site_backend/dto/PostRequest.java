package com.student.site.student_site_backend.dto;

import com.student.site.student_site_backend.entity.PostStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

/**
 * Data Transfer Object (DTO) for creating or updating a post.
 *
 * <p>Spring's validation framework automatically intercepts and validates
 * this payload. By using the {@link PostStatus} enum directly in this DTO,
 * Jackson will automatically reject requests that attempt to pass invalid
 * string values (like "ARCHIVE" instead of "ARCHIVED") before they even
 * reach our controller.</p>
 */
@Getter
@Setter
public class PostRequest {

    /**
     * The primary key of the category this post belongs to.
     */
    @NotNull(message = "Category ID is required")
    private Long categoryId;

    /**
     * The title of the post.
     */
    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    /**
     * The custom URL-friendly identifier for the post.
     *
     * <p>Optional. If omitted, the service layer will automatically
     * generate a unique slug from the title.</p>
     */
    @Size(max = 255, message = "Slug must not exceed 255 characters")
    @Pattern(regexp = "^[a-z0-9-]+$|^$", message = "Slug can only contain lowercase letters, numbers, and hyphens")
    private String slug;

    /**
     * The rich text HTML content.
     */
    @NotBlank(message = "Content is required")
    @Size(max = 100000)
    private String content;

    /**
     * A brief summary for listing pages and SEO.
     */
    @Size(max = 2000)
    private String excerpt;

    /**
     * The target publication state.
     */
    @NotNull(message = "Status is required")
    private PostStatus status;

    /**
     * The timestamp at which the post should become publicly visible.
     *
     * <p>If left null, a PUBLISHED post becomes visible immediately.</p>
     */
    private Instant publishedAt;
}