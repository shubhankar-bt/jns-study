package com.student.site.student_site_backend.controller;

import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.dto.PostResponse;
import com.student.site.student_site_backend.entity.*;
import com.student.site.student_site_backend.exception.ResourceNotFoundException;
import com.student.site.student_site_backend.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/saved-posts")
@PreAuthorize("isAuthenticated()")
public class SavedPostController {
    private final SavedPostRepository saved;
    private final UserRepository users;
    private final PostRepository posts;
    public SavedPostController(SavedPostRepository saved, UserRepository users, PostRepository posts) {
        this.saved = saved; this.users = users; this.posts = posts;
    }
    private User owner(UserDetails principal) {
        if (principal == null) throw new org.springframework.security.access.AccessDeniedException("Login required");
        return users.findByEmail(principal.getUsername())
                .filter(u -> u.getDeletedAt() == null && Boolean.TRUE.equals(u.getIsActive()))
                .orElseThrow(() -> new org.springframework.security.access.AccessDeniedException("Account unavailable"));
    }
    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<PostResponse>> list(@AuthenticationPrincipal UserDetails principal) {
        var user = owner(principal);
        return ApiResponse.success("Saved articles", saved.findVisibleSaved(user.getId(), Instant.now()).stream()
                .map(record -> PostResponse.fromEntity(record.getPost())).toList());
    }
    @GetMapping("/{postId}")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Boolean>> status(@PathVariable Long postId,
            @AuthenticationPrincipal UserDetails principal) {
        return ApiResponse.success("Save status", Map.of("saved", saved.existsByUserIdAndPostId(owner(principal).getId(), postId)));
    }
    @PutMapping("/{postId}")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> save(@PathVariable Long postId,
            @AuthenticationPrincipal UserDetails principal) {
        User user = owner(principal);
        Post post = posts.findPublicPostById(postId, PostStatus.PUBLISHED, Instant.now())
                .orElseThrow(() -> new ResourceNotFoundException("Published article not found"));
        saved.insertIfAbsent(user.getId(), postId);
        return ResponseEntity.ok(ApiResponse.success("Article saved", Map.of("saved", true)));
    }
    @DeleteMapping("/{postId}")
    @Transactional
    public ApiResponse<Map<String, Boolean>> unsave(@PathVariable Long postId,
            @AuthenticationPrincipal UserDetails principal) {
        saved.deleteOwned(owner(principal).getId(), postId);
        return ApiResponse.success("Article removed from saved list", Map.of("saved", false));
    }
}
