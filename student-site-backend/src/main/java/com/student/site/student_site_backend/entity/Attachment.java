package com.student.site.student_site_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Represents metadata for externally hosted media stored in the {@code attachments} table.
 *
 * <p>This entity ensures the backend and database remain lightweight. Instead
 * of storing binary data (BLOBs), it persists the external URLs resolving to
 * assets stored in Cloudinary (images) or Cloudflare R2 (PDFs).</p>
 *
 * <p>The database schema is strictly managed by PostgreSQL scripts.
 * Hibernate is configured with {@code ddl-auto=validate}.</p>
 */
@Entity
@Table(name = "attachments")
@Getter
@Setter
@NoArgsConstructor
public class Attachment {

    /**
     * Unique identifier of the attachment record.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false, updatable = false)
    private Long id;

    /**
     * The parent post to which this attachment belongs.
     *
     * <p>Configured with {@code FetchType.LAZY} to prevent expensive loads.
     * The database enforces an ON DELETE CASCADE constraint, automatically
     * cleaning up this metadata if the parent post is permanently destroyed.</p>
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    /**
     * The original, human-readable name of the uploaded file.
     */
    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    /**
     * The absolute external URL to access the hosted asset.
     */
    @Column(name = "file_url", nullable = false, length = 1000)
    private String fileUrl;

    /**
     * The MIME type of the file (e.g., 'image/webp' or 'application/pdf').
     */
    @Column(name = "file_type", length = 100)
    private String fileType;

    /**
     * The size of the file in bytes.
     *
     * <p>The database enforces a CHECK constraint ensuring this value
     * remains positive.</p>
     */
    @Column(name = "file_size")
    private Long fileSize;
}