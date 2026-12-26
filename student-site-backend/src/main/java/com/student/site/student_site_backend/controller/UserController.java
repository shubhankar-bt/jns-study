package com.student.site.student_site_backend.controller;

import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.dto.UserResponse;
import com.student.site.student_site_backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Exposes REST endpoints for querying user profiles.
 *
 * <p>Unlike the AuthController (which handles sessions), this controller manages
 * the actual user domain data.</p>
 */
@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * Returns the profile of the currently authenticated user.
     *
     * <p>The {@code @AuthenticationPrincipal} annotation automatically injects
     * the UserDetails object that was placed into the SecurityContext by our
     * {@link com.student.site.student_site_backend.security.JwtAuthenticationFilter}.</p>
     *
     * <p>Requires a valid authentication session (either ADMIN or STUDENT).</p>
     */
    public record ProfileUpdate(
        @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=100) String firstName,
        @jakarta.validation.constraints.NotBlank @jakarta.validation.constraints.Size(max=100) String lastName) {}

    @org.springframework.web.bind.annotation.PutMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
        @AuthenticationPrincipal UserDetails principal,
        @jakarta.validation.Valid @org.springframework.web.bind.annotation.RequestBody ProfileUpdate request) {
        return ResponseEntity.ok(ApiResponse.success("Profile updated", userService.updateProfile(principal.getUsername(), request.firstName(), request.lastName())));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        // Because the filter chain verified the token, userDetails is guaranteed to be non-null here.
        // We use the email (username) to fetch the latest state from the database.
        UserResponse response = userService.getCurrentUser(userDetails.getUsername());

        return ResponseEntity.ok(ApiResponse.success("Profile retrieved successfully", response));
    }
}