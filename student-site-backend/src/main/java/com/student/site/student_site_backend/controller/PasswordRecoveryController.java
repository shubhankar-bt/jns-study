package com.student.site.student_site_backend.controller;
import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.service.PasswordRecoveryService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/v1/auth")
public class PasswordRecoveryController {
    private final PasswordRecoveryService service;
    public PasswordRecoveryController(PasswordRecoveryService service){this.service=service;}
    public record Forgot(@NotBlank @Email @Size(max=255) String email){}
    public record Reset(@NotBlank @Pattern(regexp="[A-Za-z0-9_-]{43}") String token,@NotBlank @Size(min=8,max=72) String password){}
    @PostMapping("/forgot-password") public ApiResponse<Void> forgot(@Valid @RequestBody Forgot body){
        service.request(body.email()); return ApiResponse.success("If the account is eligible, reset instructions will be sent.");
    }
    @PostMapping("/reset-password") public ResponseEntity<ApiResponse<Void>> reset(@Valid @RequestBody Reset body){
        if(!com.student.site.student_site_backend.service.PasswordPolicy.valid(body.password())) return ResponseEntity.badRequest().body(ApiResponse.error(com.student.site.student_site_backend.service.PasswordPolicy.MESSAGE,null));
        if(!service.reset(body.token(),body.password())) return ResponseEntity.badRequest().body(ApiResponse.error("Invalid or expired reset link, or unsupported password length.",null));
        return ResponseEntity.ok(ApiResponse.success("Password updated. Please sign in again."));
    }
}
