package com.student.site.student_site_backend;

import com.student.site.student_site_backend.controller.SavedPostController;
import com.student.site.student_site_backend.entity.*;
import com.student.site.student_site_backend.exception.ResourceNotFoundException;
import com.student.site.student_site_backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.User;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class SavedPostControllerTests {
    private SavedPostRepository saved;
    private UserRepository users;
    private PostRepository posts;
    private SavedPostController controller;
    private UserDetails principal;

    @BeforeEach
    void init() {
        saved = mock(SavedPostRepository.class);
        users = mock(UserRepository.class);
        posts = mock(PostRepository.class);
        controller = new SavedPostController(saved, users, posts);
        principal = User.withUsername("student@example.com").password("unused").roles("STUDENT").build();
        com.student.site.student_site_backend.entity.User account = new com.student.site.student_site_backend.entity.User();
        account.setId(2L);
        account.setEmail("student@example.com");
        account.setIsActive(true);
        when(users.findByEmail("student@example.com")).thenReturn(Optional.of(account));
    }

    @Test
    void saveIsIdempotentAndScopedToAuthenticatedUser() {
        Post published = new Post(); published.setId(44L);published.setStatus(PostStatus.PUBLISHED);
        when(posts.findPublicPostById(eq(44L), eq(PostStatus.PUBLISHED), any(Instant.class))).thenReturn(Optional.of(published));
        assertTrue(controller.save(44L, principal).getBody().getData().get("saved"));
        verify(saved).insertIfAbsent(2L, 44L);
    }

    @Test
    void cannotSaveDraftOrMissingPost() {
        assertThrows(ResourceNotFoundException.class, () -> controller.save(44L, principal));
        verify(saved, never()).insertIfAbsent(anyLong(), anyLong());
    }

    @Test
    void unsaveNeverTouchesAnotherUsersRecords() {
        assertFalse(controller.unsave(44L, principal).getData().get("saved"));
        verify(saved).deleteOwned(2L, 44L);
    }

    @Test
    void anonymousPrincipalCannotAccessReadingList() {
        assertThrows(org.springframework.security.access.AccessDeniedException.class, () -> controller.list(null));
    }
}
