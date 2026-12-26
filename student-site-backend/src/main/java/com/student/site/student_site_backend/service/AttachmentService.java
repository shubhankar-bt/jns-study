package com.student.site.student_site_backend.service;

import com.student.site.student_site_backend.dto.AttachmentRequest;
import com.student.site.student_site_backend.dto.AttachmentResponse;
import com.student.site.student_site_backend.entity.Attachment;
import com.student.site.student_site_backend.entity.Post;
import com.student.site.student_site_backend.exception.ResourceNotFoundException;
import com.student.site.student_site_backend.repository.AttachmentRepository;
import com.student.site.student_site_backend.repository.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.student.site.student_site_backend.entity.PostStatus;
import java.time.Instant;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Orchestrates business logic for managing external file metadata.
 */
@Service
public class AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final PostRepository postRepository;
    private final R2StorageService storage;

    public AttachmentService(
            AttachmentRepository attachmentRepository,
            PostRepository postRepository, R2StorageService storage
    ) {
        this.attachmentRepository = attachmentRepository;
        this.postRepository = postRepository;
        this.storage = storage;
    }

    /**
     * Retrieves attachment metadata for a publicly visible post.
     *
     * Before exposing attachment metadata, verifies that the parent post:
     *
     * 1. Has PUBLISHED status.
     * 2. Has not been soft-deleted.
     * 3. Has reached its scheduled publication time, if specified.
     *
     * Returns HTTP 404 for nonexistent or unpublished parent posts
     * to prevent unauthorized disclosure of attachment metadata.
     *
     * A publicly visible post without attachments returns an empty list.
     *
     * @param postId the primary key of the parent post
     * @return attachments belonging to the publicly visible post
     * @throws ResourceNotFoundException if the post is not publicly visible
     */
    @Transactional(readOnly = true)
    public List<AttachmentResponse> getAttachmentsByPostId(Long postId) {

        // Enforce parent post visibility before exposing attachments.
        postRepository.findPublicPostById(
                postId,
                PostStatus.PUBLISHED,
                Instant.now()
        ).orElseThrow(() -> new ResourceNotFoundException(
                "Post not found with ID: " + postId
        ));

        // Retrieve attachment metadata only after visibility validation.
        return attachmentRepository.findAllByPostId(postId)
                .stream()
                .map(AttachmentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Stores attachment metadata and links it to an existing,
     * non-deleted post.
     *
     * Administrators may attach files to draft, archived,
     * scheduled or published posts.
     *
     * Soft-deleted posts cannot receive new attachments.
     *
     * Public visibility of attachments is independently enforced
     * by getAttachmentsByPostId().
     *
     * @param request the validated attachment metadata
     * @return the saved attachment response
     * @throws ResourceNotFoundException if the parent post
     *         does not exist or has been soft-deleted
     */
    @Transactional
    public AttachmentResponse createAttachment(AttachmentRequest request) {

        // Retrieve the parent post.
        Post post = postRepository.findById(request.getPostId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Post not found with ID: " + request.getPostId()
                ));

        // Prevent modifications to soft-deleted content.
        if (post.getDeletedAt() != null) {
            throw new ResourceNotFoundException(
                    "Cannot attach files to a deleted post."
            );
        }

        // Construct attachment metadata.
        Attachment attachment = new Attachment();
        attachment.setPost(post);
        attachment.setFileName(request.getFileName());
        attachment.setFileUrl(request.getFileUrl());
        attachment.setFileType(request.getFileType());
        attachment.setFileSize(request.getFileSize());

        // Persist and convert the entity to its response DTO.
        Attachment savedAttachment =
                attachmentRepository.save(attachment);

        return AttachmentResponse.fromEntity(savedAttachment);
    }

    /**
     * Removes attachment metadata from the database.
     *
     * <p>Note: This only deletes the database record. It does not issue API calls
     * to Cloudflare or Cloudinary to delete the physical file. That cleanup strategy
     * can be handled via asynchronous cron jobs or webhooks later.</p>
     *
     * @param id the primary key of the attachment
     * @throws ResourceNotFoundException if the attachment ID does not exist
     */
    @Transactional
    public void deleteAttachment(Long id) {
        Attachment a = attachmentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Attachment not found"));
        attachmentRepository.delete(a);
        if (a.getFileUrl().startsWith("r2:")) {
            String key = a.getFileUrl().substring(3);
            org.springframework.transaction.support.TransactionSynchronizationManager.registerSynchronization(new org.springframework.transaction.support.TransactionSynchronization() {
                @Override public void afterCommit() { cleanup(key); }
            });
        }
    }

    private void cleanup(String key) {
        try { storage.delete(key); } catch (RuntimeException e) {
            org.slf4j.LoggerFactory.getLogger(AttachmentService.class).warn("R2 cleanup failed for {}", key, e);
        }
    }

    @Transactional
    public AttachmentResponse upload(Long postId, org.springframework.web.multipart.MultipartFile file, Long replaceId) throws java.io.IOException {
        if (file.isEmpty() || file.getSize() > 20L * 1024 * 1024)
            throw new IllegalArgumentException("Select a PDF up to 20 MB");
        byte[] data = file.getBytes();
        if (data.length < 5 || !new String(data, 0, 5, java.nio.charset.StandardCharsets.US_ASCII).equals("%PDF-"))
            throw new IllegalArgumentException("Only PDF files are accepted");
        Post post = postRepository.findById(postId).filter(p -> p.getDeletedAt() == null)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        Attachment a = replaceId == null ? new Attachment() : attachmentRepository.findById(replaceId)
            .filter(existing -> existing.getPost().getId().equals(postId)).orElseThrow(() -> new ResourceNotFoundException("Attachment not found"));
        String previous = a.getFileUrl();
        String key = "pdf/" + java.util.UUID.randomUUID() + ".pdf";
        storage.upload(key, data);
        org.springframework.transaction.support.TransactionSynchronizationManager.registerSynchronization(new org.springframework.transaction.support.TransactionSynchronization() {
            @Override public void afterCompletion(int status) {
                if (status == STATUS_ROLLED_BACK) cleanup(key);
                else if (status == STATUS_COMMITTED && previous != null && previous.startsWith("r2:")) cleanup(previous.substring(3));
            }
        });
        String name = java.util.Objects.toString(file.getOriginalFilename(), "document.pdf").replace('\\', '/');
        name = name.substring(name.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}]", "");
        if (name.isBlank()) name = "document.pdf";
        if (name.length() > 255) name = name.substring(0, 251) + ".pdf";
        a.setPost(post); a.setFileName(name); a.setFileUrl("r2:" + key); a.setFileType("application/pdf"); a.setFileSize(file.getSize());
        return AttachmentResponse.fromEntity(attachmentRepository.saveAndFlush(a));
    }

    @Transactional(readOnly = true)
    public java.net.URI publicFile(Long id, boolean download) {
        Attachment a = attachmentRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Attachment not found"));
        postRepository.findPublicPostById(a.getPost().getId(), PostStatus.PUBLISHED, Instant.now())
            .orElseThrow(() -> new ResourceNotFoundException("Attachment not found"));
        if (!a.getFileUrl().startsWith("r2:")) throw new ResourceNotFoundException("Attachment not found");
        return storage.signedUrl(a.getFileUrl().substring(3), download);
    }
}
