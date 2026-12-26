package com.student.site.student_site_backend.service;

import com.student.site.student_site_backend.dto.CategoryRequest;
import com.student.site.student_site_backend.dto.CategoryResponse;
import com.student.site.student_site_backend.entity.Category;
import com.student.site.student_site_backend.exception.ResourceNotFoundException;
import com.student.site.student_site_backend.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

/**
 * Orchestrates business logic for content categories.
 *
 * <p>This service isolates the database repository from the web layer,
 * enforcing business rules such as slug uniqueness, automatic slug generation,
 * and entity-to-DTO mapping.</p>
 */
@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    /**
     * Retrieves all categories currently available in the database.
     *
     * <p>Because categories are relatively few in number, this method returns
     * an unpaginated list, which is ideal for populating a navigation menu
     * in the Next.js frontend.</p>
     *
     * @return a list of category response DTOs
     */
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(CategoryResponse::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Retrieves a single category by its unique URL slug.
     *
     * @param slug the URL-friendly identifier
     * @return the requested category DTO
     * @throws ResourceNotFoundException if no category matches the given slug
     */
    @Transactional(readOnly = true)
    public CategoryResponse getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with slug: " + slug));

        return CategoryResponse.fromEntity(category);
    }

    /**
     * Creates a new content category.
     *
     * <p>If a custom slug is not provided, one is automatically generated from
     * the category name.</p>
     *
     * @param request the validated category payload
     * @return the newly created category DTO
     */
    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        String slug = determineSlug(request.getName(), request.getSlug());
        validateSlugUniqueness(slug, null);

        Category category = new Category();
        category.setName(request.getName());
        category.setSlug(slug);

        Category savedCategory = categoryRepository.save(category);
        return CategoryResponse.fromEntity(savedCategory);
    }

    /**
     * Updates an existing content category.
     *
     * @param id the primary key of the category to update
     * @param request the validated payload containing new values
     * @return the updated category DTO
     * @throws ResourceNotFoundException if the category ID does not exist
     */
    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));

        String slug = determineSlug(request.getName(), request.getSlug());
        validateSlugUniqueness(slug, id);

        category.setName(request.getName());
        category.setSlug(slug);

        Category updatedCategory = categoryRepository.save(category);
        return CategoryResponse.fromEntity(updatedCategory);
    }

    /**
     * Removes a category from the system.
     *
     * <p>Note: Because the database schema employs an {@code ON DELETE RESTRICT}
     * foreign key constraint on the {@code posts} table, deleting a category
     * that currently contains posts will trigger a DataIntegrityViolationException.
     * This acts as a database-level safety net against accidental content orphanhood.</p>
     *
     * @param id the primary key of the category to delete
     * @throws ResourceNotFoundException if the category ID does not exist
     */
    @Transactional
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category not found with ID: " + id);
        }
        categoryRepository.deleteById(id);
    }

    /**
     * Helper method to determine the final slug. Auto-generates one if the provided
     * custom slug is blank.
     */
    private String determineSlug(String name, String customSlug) {
        if (customSlug != null && !customSlug.isBlank()) {
            return customSlug.toLowerCase(Locale.ROOT);
        }
        // Auto-generate: convert to lowercase, replace non-alphanumeric with hyphens, remove duplicate hyphens
        return ContentSlug.generate(name, "category");
    }

    /**
     * Helper method to verify that a slug is not already in use by another category.
     *
     * @param slug the proposed slug
     * @param excludeId an ID to exclude from the check (used during updates)
     * @throws IllegalArgumentException if the slug is already taken
     */
    private void validateSlugUniqueness(String slug, Long excludeId) {
        categoryRepository.findBySlug(slug).ifPresent(existingCategory -> {
            if (excludeId == null || !existingCategory.getId().equals(excludeId)) {
                // The GlobalExceptionHandler will eventually translate IllegalArgumentException
                // into a 400 Bad Request if we explicitly add an @ExceptionHandler for it,
                // but standard practice often bubbles it to a generic 400 or 500.
                throw new IllegalArgumentException("A category with this slug already exists.");
            }
        });
    }
}