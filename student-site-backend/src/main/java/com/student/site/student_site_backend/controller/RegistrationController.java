package com.student.site.student_site_backend.controller;
import com.student.site.student_site_backend.dto.*;
import com.student.site.student_site_backend.entity.*;
import com.student.site.student_site_backend.repository.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.dao.DataIntegrityViolationException;
import java.util.Locale;
@RestController
@RequestMapping("/api/v1/auth")
public class RegistrationController {
 private final UserRepository users; private final PasswordEncoder encoder; private final com.student.site.student_site_backend.service.AccountSecurityService accounts;
 public RegistrationController(UserRepository users,PasswordEncoder encoder,com.student.site.student_site_backend.service.AccountSecurityService accounts){this.users=users;this.encoder=encoder;this.accounts=accounts;}
 public record Registration(@NotBlank @Email @Size(max=255) String email,@NotBlank @Size(min=8,max=72) String password,@NotBlank @Size(max=100) String firstName,@NotBlank @Size(max=100) String lastName){}
 @PostMapping("/register") public ResponseEntity<ApiResponse<Void>> register(@Valid @RequestBody Registration r){
  if(!com.student.site.student_site_backend.service.PasswordPolicy.valid(r.password())) return ResponseEntity.badRequest().body(ApiResponse.error(com.student.site.student_site_backend.service.PasswordPolicy.MESSAGE,null));
  String email=r.email().trim().toLowerCase(Locale.ROOT);
  if(users.existsByEmail(email)) return ResponseEntity.status(409).body(ApiResponse.error("Unable to register with this email",null));
  User u=new User();u.setEmail(email);u.setPasswordHash(encoder.encode(r.password()));u.setFirstName(r.firstName().trim());u.setLastName(r.lastName().trim());u.setRole(UserRole.ROLE_STUDENT);u.setIsActive(true);u.setIsEmailVerified(false);
  try {users.saveAndFlush(u);} catch(DataIntegrityViolationException e){return ResponseEntity.status(409).body(ApiResponse.error("Unable to register with this email",null));}
  accounts.verifyRequest(email);
  return ResponseEntity.status(201).body(ApiResponse.success("Account created"));
 }
}
