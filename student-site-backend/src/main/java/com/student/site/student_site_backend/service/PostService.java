package com.student.site.student_site_backend.service;

import com.student.site.student_site_backend.dto.PostRequest;
import com.student.site.student_site_backend.dto.PostResponse;
import com.student.site.student_site_backend.entity.Category;
import com.student.site.student_site_backend.entity.Post;
import com.student.site.student_site_backend.entity.PostStatus;
import com.student.site.student_site_backend.exception.ResourceNotFoundException;
import com.student.site.student_site_backend.repository.CategoryRepository;
import com.student.site.student_site_backend.repository.PostRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;

/**
 * Orchestrates business logic for articles and study materials.
 *
 * <p>This service enforces our strict soft-deletion rules and ensures
 * that scheduled publishing logic is resolved using the exact server time
 * at the moment the request is processed.</p>
 */
@Service
public class PostService {

    private final PostRepository postRepository;
    private final CategoryRepository categoryRepository;

    public PostService(PostRepository postRepository, CategoryRepository categoryRepository) {
        this.postRepository = postRepository;
        this.categoryRepository = categoryRepository;
    }

    /**
     * Retrieves a paginated list of publicly visible posts.
     *
     * <p>This method injects the exact {@code Instant.now()} into the repository
     * query to resolve scheduled publication times dynamically.</p>
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getPublicPosts(Pageable pageable) {
        return postRepository.findPublishedPosts(PostStatus.PUBLISHED, Instant.now(), pageable)
                .map(PostResponse::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<PostResponse> searchPublicPosts(String category, String query, Pageable pageable) {
        String normalizedCategory = category == null || category.isBlank() ? null : category.trim().toLowerCase(Locale.ROOT);
        String normalizedQuery = query == null || query.isBlank() ? null : query.strip().toLowerCase(Locale.ROOT);
        if (normalizedQuery != null) {
            if (normalizedQuery.length() > 120) throw new IllegalArgumentException("Search is limited to 120 characters");
            normalizedQuery = "%" + normalizedQuery.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        }
        return postRepository.searchPublicPosts(PostStatus.PUBLISHED, Instant.now(), normalizedCategory, normalizedQuery, pageable)
                .map(PostResponse::fromEntity);
    }

    /**
     * Retrieves a paginated list of publicly visible posts filtered by category.
     */
    @Transactional(readOnly = true)
    public Page<PostResponse> getPublicPostsByCategory(String categorySlug, Pageable pageable) {
        Category category = categoryRepository.findBySlug(categorySlug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with slug: " + categorySlug));

        return postRepository.findPublishedPostsByCategory(category.getId(), PostStatus.PUBLISHED, Instant.now(), pageable)
                .map(PostResponse::fromEntity);
    }

    /**
     * Retrieves a publicly visible post by its unique slug.
     *
     * A post is accessible through the public API only when:
     * 1. Its status is PUBLISHED.
     * 2. It has not been soft-deleted.
     * 3. Its scheduled publication time has been reached,
     *    or no publication timestamp has been specified.
     *
     * Returns a 404 response for both nonexistent and unpublished
     * posts to prevent disclosure of private content existence.
     *
     * Administrative previews must use a separate protected API.
     *
     * @param slug the unique URL-friendly post identifier
     * @return the publicly visible post response
     * @throws ResourceNotFoundException if the post is not publicly visible
     */
    @Transactional(readOnly = true)
    public PostResponse getPostBySlug(String slug) {

        Post post = postRepository.findPublicPostBySlug(
                slug,
                PostStatus.PUBLISHED,
                Instant.now()
        ).orElseThrow(() -> new ResourceNotFoundException(
                "Post not found with slug: " + slug
        ));

        return PostResponse.fromEntity(post);
    }

    /**
     * Creates a new post.
     *
     * <p>If the client doesn't explicitly provide a slug, this method dynamically
     * generates a URL-friendly identifier based on the title.</p>
     */
    @Transactional
    public PostResponse createPost(PostRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        String slug = determineSlug(request.getTitle(), request.getSlug());
        if(slug.isBlank()) throw new IllegalArgumentException("A URL slug is required");
        validateSlugUniqueness(slug, null);

        Post post = new Post();
        post.setCategory(category);
        post.setTitle(request.getTitle());
        post.setSlug(slug);
        post.setContent(request.getContent());
        post.setExcerpt(request.getExcerpt());
        post.setStatus(request.getStatus());
        post.setPublishedAt(request.getStatus()==PostStatus.PUBLISHED ? (request.getPublishedAt()!=null ? request.getPublishedAt() : (post.getPublishedAt()!=null ? post.getPublishedAt() : Instant.now())) : null);

        Post savedPost = postRepository.save(post);
        return PostResponse.fromEntity(savedPost);
    }

    /**
     * Updates an existing post.
     */
    @Transactional
    public PostResponse updatePost(Long id, PostRequest request) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with ID: " + id));

        // Enforce soft-deletion semantics: do not allow updates to deleted posts
        if (post.getDeletedAt() != null) {
            throw new ResourceNotFoundException("Cannot update a deleted post.");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        String slug = determineSlug(request.getTitle(), request.getSlug());
        if(slug.isBlank()) throw new IllegalArgumentException("A URL slug is required");
        validateSlugUniqueness(slug, id);

        post.setCategory(category);
        post.setTitle(request.getTitle());
        post.setSlug(slug);
        post.setContent(request.getContent());
        post.setExcerpt(request.getExcerpt());
        post.setStatus(request.getStatus());
        post.setPublishedAt(request.getStatus()==PostStatus.PUBLISHED ? (request.getPublishedAt()!=null ? request.getPublishedAt() : (post.getPublishedAt()!=null ? post.getPublishedAt() : Instant.now())) : null);

        Post updatedPost = postRepository.save(post);
        return PostResponse.fromEntity(updatedPost);
    }

    /**
     * Marks a post as soft-deleted.
     *
     * <p>We do not use {@code repository.delete(post)} because physical deletion
     * breaks historical audits and destroys related metrics. Setting
     * {@code deletedAt} hides the post from all standard queries.</p>
     */
    @Transactional
    public void deletePost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with ID: " + id));

        if (post.getDeletedAt() == null) {
            post.setDeletedAt(Instant.now());
            postRepository.save(post);
        }
    }

    /**
     * Generates a safe, URL-friendly slug.
     */
    private String determineSlug(String title, String customSlug) {
        if (customSlug != null && !customSlug.isBlank()) {
            return customSlug.toLowerCase(Locale.ROOT);
        }
        return ContentSlug.generate(title, "post");
    }

    /**
     * Ensures the proposed slug does not collide with an active or deleted post.
     */
    private void validateSlugUniqueness(String slug, Long excludeId) {
        postRepository.findBySlug(slug).ifPresent(existingPost -> {
            if (excludeId == null || !existingPost.getId().equals(excludeId)) {
                throw new IllegalArgumentException("A post with this slug already exists.");
            }
        });
    }
}