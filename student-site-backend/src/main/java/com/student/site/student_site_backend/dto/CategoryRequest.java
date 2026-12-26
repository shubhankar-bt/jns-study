package com.student.site.student_site_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Data Transfer Object (DTO) for creating or updating a category.
 *
 * <p>Spring's validation framework automatically processes these constraints
 * when the {@code @Valid} annotation is applied in the controller. This ensures
 * that malformed data never reaches the business logic layer.</p>
 */
@Getter
@Setter
public class CategoryRequest {

    /**
     * The display name of the category.
     *
     * <p>It cannot be blank and is restricted to 100 characters to perfectly
     * match the PostgreSQL schema definition for the {@code categories} table.</p>
     */
    @NotBlank(message = "Category name is required")
    @Size(max = 100, message = "Category name must not exceed 100 characters")
    private String name;

    /**
     * The URL-friendly identifier for the category.
     *
     * <p>This field is optional. If left null or blank, the service layer will
     * automatically generate a slug from the category name. If provided, it is
     * validated to ensure it only contains lowercase letters, numbers, and hyphens.</p>
     */
    @Size(max = 120, message = "Slug must not exceed 120 characters")
    @Pattern(regexp = "^[a-z0-9-]+$|^$", message = "Slug can only contain lowercase letters, numbers, and hyphens")
    private String slug;
}