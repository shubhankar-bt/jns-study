package com.student.site.student_site_backend.controller;

import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.dto.AttachmentRequest;
import com.student.site.student_site_backend.dto.AttachmentResponse;
import com.student.site.student_site_backend.service.AttachmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.time.Instant;
import com.student.site.student_site_backend.dto.StudyMaterialResponse;
import com.student.site.student_site_backend.entity.PostStatus;
import com.student.site.student_site_backend.repository.AttachmentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

/**
 * Exposes REST endpoints for managing post attachments.
 *
 * <p>Separating attachments into their own controller keeps the PostController
 * clean and allows the Next.js frontend to fetch heavy attachment lists asynchronously
 * or in parallel Server Components without slowing down the initial post render.</p>
 */
@RestController
@RequestMapping("/api/v1/attachments")
public class AttachmentController {

    private final AttachmentService attachmentService;
    private final AttachmentRepository attachmentRepository;

    public AttachmentController(AttachmentService attachmentService, AttachmentRepository attachmentRepository) {
        this.attachmentService = attachmentService;
        this.attachmentRepository = attachmentRepository;
    }

    /**
     * Retrieves all attachments for a specific post.
     *
     * <p>Publicly accessible. Typically called when rendering the bottom of an
     * article page where "Downloadable Resources" are listed.</p>
     */
    @GetMapping("/post/{postId}")
    public ResponseEntity<ApiResponse<List<AttachmentResponse>>> getAttachmentsByPostId(
            @PathVariable Long postId
    ) {
        List<AttachmentResponse> attachments = attachmentService.getAttachmentsByPostId(postId);
        return ResponseEntity.ok(ApiResponse.success("Attachments retrieved successfully", attachments));
    }

    @GetMapping("/materials")
    public ResponseEntity<ApiResponse<Page<StudyMaterialResponse>>> getPublicMaterials(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String category, @RequestParam(defaultValue = "") String q) {
        if (page < 0 || page > 100000 || size < 1 || size > 50 || q.length() > 120) {
            return ResponseEntity.badRequest().body(ApiResponse.<Page<StudyMaterialResponse>>error("Invalid pagination", null));
        }
        String filter = category == null || category.isBlank() ? null : category.strip().toLowerCase(java.util.Locale.ROOT);
        if (filter != null && filter.length() > 100) {
            return ResponseEntity.badRequest().body(ApiResponse.<Page<StudyMaterialResponse>>error("Invalid category", null));
        }
        Page<StudyMaterialResponse> results = attachmentRepository.findPublicMaterials(
            PostStatus.PUBLISHED, Instant.now(), filter, "%" + q.strip().toLowerCase(java.util.Locale.ROOT) + "%",
            PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id")))
            .map(StudyMaterialResponse::fromEntity);
        return ResponseEntity.ok(ApiResponse.success("Study materials", results));
    }

    /**
     * Links a new file to a post.
     *
     * <p>Protected endpoint. Requires {@code ROLE_ADMIN}.</p>
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AttachmentResponse>> createAttachment(
            @Valid @RequestBody AttachmentRequest request
    ) {
        AttachmentResponse attachment = attachmentService.createAttachment(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Attachment created successfully", attachment));
    }

    /**
     * Deletes an attachment record.
     *
     * <p>Protected endpoint. Requires {@code ROLE_ADMIN}.</p>
     */
    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AttachmentResponse>> upload(@RequestParam Long postId,
            @RequestParam org.springframework.web.multipart.MultipartFile file,
            @RequestParam(required = false) Long replaceId) throws java.io.IOException {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("PDF uploaded", attachmentService.upload(postId, file, replaceId)));
    }

    @GetMapping("/file/{id}")
    public ResponseEntity<Void> file(@PathVariable Long id, @RequestParam(defaultValue = "false") boolean download) {
        return ResponseEntity.status(HttpStatus.FOUND).location(attachmentService.publicFile(id, download))
            .header("Cache-Control", "no-store").build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteAttachment(@PathVariable Long id) {
        attachmentService.deleteAttachment(id);
        return ResponseEntity.ok(ApiResponse.success("Attachment deleted successfully"));
    }
}