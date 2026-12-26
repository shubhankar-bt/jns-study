package com.student.site.student_site_backend.controller;
import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.service.AccountSecurityService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
@RestController @RequestMapping("/api/v1")
public class AccountSecurityController {
 private final AccountSecurityService service;
 public AccountSecurityController(AccountSecurityService service){this.service=service;}
 public record Token(@NotBlank @Pattern(regexp="[A-Za-z0-9_-]{43}") String token){}
 public record Password(@NotBlank @Size(max=72) String currentPassword,@NotBlank @Size(min=8,max=72) String newPassword){}
 public record EmailRequest(@NotBlank @Size(max=72) String currentPassword,@NotBlank @Email @Size(max=255) String email){}
 @ExceptionHandler(AccountSecurityService.AccountRequestException.class) public ResponseEntity<ApiResponse<Void>> accountError(AccountSecurityService.AccountRequestException e){return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage(),null));}
 private ResponseEntity<ApiResponse<Void>> result(boolean ok,String message){return ok?ResponseEntity.ok(ApiResponse.success(message)):ResponseEntity.badRequest().body(ApiResponse.error("Unable to complete request. Check your details or try again later.",null));}
 @PostMapping("/auth/verify-email") public ResponseEntity<ApiResponse<String>> confirm(@Valid @RequestBody Token t){String purpose=service.confirm(t.token());return purpose==null?ResponseEntity.badRequest().body(ApiResponse.error("Invalid or expired confirmation link.",null)):ResponseEntity.ok(ApiResponse.success("Email confirmed",purpose));}
 @PostMapping("/users/me/verification") public ResponseEntity<ApiResponse<Void>> resend(@AuthenticationPrincipal UserDetails u){return result(service.verifyRequest(u.getUsername()),"Verification link requested");}
 @PostMapping("/users/me/password") public ResponseEntity<ApiResponse<Void>> password(@AuthenticationPrincipal UserDetails u,@Valid @RequestBody Password p){return result(service.changePassword(u.getUsername(),p.currentPassword(),p.newPassword()),"Password changed");}
 @GetMapping("/users/me/email") public ResponseEntity<ApiResponse<AccountSecurityService.PendingEmail>> pending(@AuthenticationPrincipal UserDetails u){return ResponseEntity.ok(ApiResponse.success("Pending email change",service.pendingEmail(u.getUsername())));}
 @DeleteMapping("/users/me/email") public ResponseEntity<ApiResponse<Void>> cancel(@AuthenticationPrincipal UserDetails u){return result(service.cancelEmail(u.getUsername()),"Email change cancelled");}
 @PostMapping("/users/me/email") public ResponseEntity<ApiResponse<Void>> email(@AuthenticationPrincipal UserDetails u,@Valid @RequestBody EmailRequest e){return result(service.changeEmail(u.getUsername(),e.currentPassword(),e.email()),"Confirmation link requested");}
}
