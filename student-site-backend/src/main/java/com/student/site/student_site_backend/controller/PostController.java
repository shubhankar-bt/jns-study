package com.student.site.student_site_backend.controller;

import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.dto.PostRequest;
import com.student.site.student_site_backend.dto.PostResponse;
import com.student.site.student_site_backend.service.PostService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Exposes REST endpoints for querying and managing posts.
 *
 * <p>Spring Data Web Support is implicitly used here to allow clients to
 * construct pagination natively via query parameters (e.g., {@code ?page=0&size=10}).</p>
 */
@RestController
@RequestMapping("/api/v1/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    /**
     * Retrieves a paginated list of all publicly visible posts.
     *
     * <p>Publicly accessible. Default sorting is by creation date (newest first).</p>
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<PostResponse>>> getPublicPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q
    ) {
        if (page < 0 || page > 100000 || size < 1 || size > 50 ||
                (q != null && q.length() > 120) || (category != null && category.length() > 100)) {
            return ResponseEntity.badRequest().body(ApiResponse.<Page<PostResponse>>error("Invalid pagination or filter (size max 50; query max 120 characters)", null));
        }
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<PostResponse> posts = postService.searchPublicPosts(category, q, pageable);
        return ResponseEntity.ok(ApiResponse.success("Posts retrieved successfully", posts));
    }

    /**
     * Retrieves a specific post by its slug.
     *
     * <p>Publicly accessible. Used by Next.js to render individual article pages.</p>
     */
    @GetMapping("/{slug}")
    public ResponseEntity<ApiResponse<PostResponse>> getPostBySlug(@PathVariable String slug) {
        PostResponse post = postService.getPostBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success("Post retrieved successfully", post));
    }

    /**
     * Creates a new post.
     *
     * <p>Protected endpoint. Requires {@code ROLE_ADMIN}.</p>
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PostResponse>> createPost(
            @Valid @RequestBody PostRequest request
    ) {
        PostResponse post = postService.createPost(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Post created successfully", post));
    }

    /**
     * Updates an existing post.
     *
     * <p>Protected endpoint. Requires {@code ROLE_ADMIN}.</p>
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PostResponse>> updatePost(
            @PathVariable Long id,
            @Valid @RequestBody PostRequest request
    ) {
        PostResponse post = postService.updatePost(id, request);
        return ResponseEntity.ok(ApiResponse.success("Post updated successfully", post));
    }

    /**
     * Soft-deletes a post.
     *
     * <p>Protected endpoint. Requires {@code ROLE_ADMIN}.</p>
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePost(@PathVariable Long id) {
        postService.deletePost(id);
        return ResponseEntity.ok(ApiResponse.success("Post deleted successfully"));
    }
}