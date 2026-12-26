package com.student.site.student_site_backend.repository;

import com.student.site.student_site_backend.entity.SavedPost;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.List;

public interface SavedPostRepository extends JpaRepository<SavedPost, Long> {
    @Modifying
    @Query(value = "INSERT INTO saved_posts (user_id, post_id) VALUES (:userId, :postId) ON CONFLICT (user_id, post_id) DO NOTHING", nativeQuery = true)
    int insertIfAbsent(@Param("userId") Long userId, @Param("postId") Long postId);
    boolean existsByUserIdAndPostId(Long userId, Long postId);
    @Modifying
    @Query("DELETE FROM SavedPost s WHERE s.user.id = :userId AND s.post.id = :postId")
    int deleteOwned(@Param("userId") Long userId, @Param("postId") Long postId);
    @Query("""
        SELECT s FROM SavedPost s JOIN FETCH s.post p JOIN FETCH p.category
        WHERE s.user.id = :userId AND p.status = com.student.site.student_site_backend.entity.PostStatus.PUBLISHED
        AND p.deletedAt IS NULL AND (p.publishedAt IS NULL OR p.publishedAt <= :now)
        ORDER BY s.createdAt DESC
        """)
    List<SavedPost> findVisibleSaved(@Param("userId") Long userId, @Param("now") Instant now);
}
