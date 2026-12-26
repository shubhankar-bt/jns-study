package com.student.site.student_site_backend.repository;

import com.student.site.student_site_backend.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository responsible for persistence operations on {@link Category} entities.
 *
 * <p>Provides the standard CRUD operations inherited from {@link JpaRepository}
 * and exposes category-specific queries required by the application.</p>
 *
 * <p>Categories are referenced by posts and also exposed through
 * SEO-friendly slugs used by the frontend for category-based navigation
 * and content filtering.</p>
 */
@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    /**
     * Retrieves a category using its unique, URL-friendly slug.
     *
     * <p>This lookup is used when resolving category-based requests from the
     * frontend, such as a route like {@code /category/current-affairs}.</p>
     *
     * @param slug the unique URL-friendly identifier of the category
     * @return an {@link Optional} containing the matching category when found;
     *         otherwise an empty Optional
     */
    Optional<Category> findBySlug(String slug);
}