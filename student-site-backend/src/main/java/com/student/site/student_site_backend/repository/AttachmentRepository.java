package com.student.site.student_site_backend.repository;

import com.student.site.student_site_backend.entity.Attachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.student.site.student_site_backend.entity.PostStatus;
import java.time.Instant;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Data access layer for the {@link Attachment} entity.
 *
 * <p>Provides methods to manage metadata for files stored in Cloudinary
 * or Cloudflare R2.</p>
 */
@Repository
public interface AttachmentRepository extends JpaRepository<Attachment, Long> {

    /**
     * Retrieves all attachments associated with a specific post.
     *
     * <p>Used primarily when rendering a post that contains downloadable
     * study materials (e.g., PDF notes).</p>
     *
     * @param postId the primary key of the parent post
     * @return a list of attachments belonging to the post
     */
    List<Attachment> findAllByPostId(Long postId);

    @Query(value = """
        SELECT a FROM Attachment a JOIN FETCH a.post p JOIN FETCH p.category c
        WHERE p.status = :status AND p.deletedAt IS NULL
          AND (p.publishedAt IS NULL OR p.publishedAt <= :now)
          AND (:category IS NULL OR c.slug = :category)
          AND (lower(a.fileName) like :q OR lower(p.title) like :q OR lower(c.name) like :q)
        """, countQuery = """
        SELECT COUNT(a) FROM Attachment a JOIN a.post p JOIN p.category c
        WHERE p.status = :status AND p.deletedAt IS NULL
          AND (p.publishedAt IS NULL OR p.publishedAt <= :now)
          AND (:category IS NULL OR c.slug = :category)
          AND (lower(a.fileName) like :q OR lower(p.title) like :q OR lower(c.name) like :q)
        """)
    Page<Attachment> findPublicMaterials(@Param("status") PostStatus status,
        @Param("now") Instant now, @Param("category") String category, @Param("q") String q, Pageable pageable);
}