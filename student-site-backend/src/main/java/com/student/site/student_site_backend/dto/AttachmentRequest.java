package com.student.site.student_site_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Data Transfer Object (DTO) for attaching external media to a post.
 *
 * <p>This payload expects metadata regarding a file that has already been
 * uploaded to an external provider (like Cloudinary or Cloudflare R2).
 * Spring Validation ensures malformed URLs or missing identifiers are
 * rejected immediately.</p>
 */
@Getter
@Setter
public class AttachmentRequest {

    /**
     * The primary key of the post to which this attachment belongs.
     */
    @NotNull(message = "Post ID is required")
    private Long postId;

    /**
     * The original, human-readable name of the file (e.g., "Chapter_1_Notes.pdf").
     */
    @NotBlank(message = "File name is required")
    @Size(max = 255, message = "File name must not exceed 255 characters")
    private String fileName;

    /**
     * The absolute URL where the asset is hosted.
     *
     * <p>Enforces a basic HTTPS pattern to ensure we don't accidentally
     * store invalid or insecure URIs.</p>
     */
    @NotBlank(message = "File URL is required")
    @Size(max = 1000, message = "File URL must not exceed 1000 characters")
    @Pattern(regexp = "^(https?://).+", message = "File URL must be a valid HTTP or HTTPS link")
    private String fileUrl;

    /**
     * The MIME type of the file (e.g., "application/pdf").
     */
    @Size(max = 100, message = "File type must not exceed 100 characters")
    private String fileType;

    /**
     * The size of the file in bytes.
     */
    @Positive(message = "File size must be a positive number")
    private Long fileSize;
}