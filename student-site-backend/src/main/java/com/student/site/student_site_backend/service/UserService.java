package com.student.site.student_site_backend.service;

import com.student.site.student_site_backend.dto.UserResponse;
import com.student.site.student_site_backend.entity.User;
import com.student.site.student_site_backend.exception.ResourceNotFoundException;
import com.student.site.student_site_backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Orchestrates business logic pertaining to user account retrieval and management.
 *
 * <p>This service sits between the Controller and the Repository, ensuring that
 * raw JPA entities are converted to safe DTOs before reaching the web layer.</p>
 */
@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Retrieves the profile of a user based on their authenticated email address.
     *
     * <p>Because this is called on almost every frontend page load to hydrate the
     * application context, it is marked as read-only for optimal transaction
     * performance.</p>
     *
     * @param email the email address extracted from the Security Context (JWT)
     * @return the sanitized user profile DTO
     * @throws ResourceNotFoundException if the user has been deleted or cannot be found
     */
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email.toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        // Enforce soft-deletion constraints if applicable
        if (user.getDeletedAt() != null) {
            throw new ResourceNotFoundException("This account has been deleted.");
        }

        return UserResponse.fromEntity(user);
    }
    @Transactional
    public UserResponse updateProfile(String email, String firstName, String lastName) {
        User user = userRepository.findByEmail(email.toLowerCase(Locale.ROOT))
            .filter(u -> u.getDeletedAt() == null && Boolean.TRUE.equals(u.getIsActive()))
            .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        user.setFirstName(firstName.strip());
        user.setLastName(lastName.strip());
        return UserResponse.fromEntity(userRepository.save(user));
    }
}
