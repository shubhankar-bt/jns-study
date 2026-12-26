package com.student.site.student_site_backend.dto;

import com.student.site.student_site_backend.entity.Category;
import lombok.Builder;
import lombok.Getter;

/**
 * Data Transfer Object (DTO) representing a Category sent back to the client.
 *
 * <p>By returning a DTO instead of the raw JPA Entity, we decouple our database
 * schema from our public API contract. This prevents infinite recursion issues
 * during JSON serialization and allows us to change the database structure
 * without breaking the Next.js frontend.</p>
 */
@Getter
@Builder
public class CategoryResponse {

    private final Long id;
    private final String name;
    private final String slug;

    /**
     * Factory method to map a JPA {@link Category} entity to a response DTO.
     *
     * @param category the persistent entity
     * @return the mapped response object
     */
    public static CategoryResponse fromEntity(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .slug(category.getSlug())
                .build();
    }
}