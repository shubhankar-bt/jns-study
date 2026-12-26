package com.student.site.student_site_backend.controller;

import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.dto.CategoryRequest;
import com.student.site.student_site_backend.dto.CategoryResponse;
import com.student.site.student_site_backend.service.CategoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Exposes REST endpoints for managing content categories.
 *
 * <p>All responses are wrapped in the application's standardized
 * {@link ApiResponse} format. Read-only endpoints are completely public,
 * whereas mutation endpoints require the user to possess the {@code ADMIN} role.</p>
 */
@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    /**
     * Retrieves all categories.
     *
     * <p>Publicly accessible. Used to populate frontend navigation menus.</p>
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAllCategories() {
        List<CategoryResponse> categories = categoryService.getAllCategories();
        return ResponseEntity.ok(ApiResponse.success("Categories retrieved successfully", categories));
    }

    /**
     * Retrieves a specific category by its slug.
     *
     * <p>Publicly accessible. Used when navigating to a specific topic page.</p>
     */
    @GetMapping("/{slug}")
    public ResponseEntity<ApiResponse<CategoryResponse>> getCategoryBySlug(@PathVariable String slug) {
        CategoryResponse category = categoryService.getCategoryBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success("Category retrieved successfully", category));
    }

    /**
     * Creates a new category.
     *
     * <p>Protected endpoint. Spring Security verifies that the incoming JWT
     * contains the {@code ROLE_ADMIN} authority before execution reaches
     * this method.</p>
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(
            @Valid @RequestBody CategoryRequest request
    ) {
        // Validation errors (like a blank name) are automatically caught
        // by the GlobalExceptionHandler's MethodArgumentNotValidException handler.
        CategoryResponse category = categoryService.createCategory(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Category created successfully", category));
    }

    /**
     * Updates an existing category.
     *
     * <p>Protected endpoint. Requires {@code ROLE_ADMIN}.</p>
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        CategoryResponse category = categoryService.updateCategory(id, request);
        return ResponseEntity.ok(ApiResponse.success("Category updated successfully", category));
    }

    /**
     * Deletes a category.
     *
     * <p>Protected endpoint. Requires {@code ROLE_ADMIN}. Fails if the
     * category is currently associated with any posts.</p>
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return ResponseEntity.ok(ApiResponse.success("Category deleted successfully"));
    }
}