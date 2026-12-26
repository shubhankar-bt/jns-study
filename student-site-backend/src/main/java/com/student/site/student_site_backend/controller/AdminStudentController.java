package com.student.site.student_site_backend.controller;
import com.student.site.student_site_backend.dto.ApiResponse;
import com.student.site.student_site_backend.entity.*;
import com.student.site.student_site_backend.repository.*;
import com.student.site.student_site_backend.service.PasswordPolicy;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.Locale;
@RestController
@RequestMapping("/api/v1/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminStudentController {
 private final UserRepository users; private final PasswordEncoder encoder; private final RefreshTokenRepository sessions; private final PasswordResetTokenRepository resets; private final AccountEmailTokenRepository tokens;
 public AdminStudentController(UserRepository users, PasswordEncoder encoder, RefreshTokenRepository sessions, PasswordResetTokenRepository resets, AccountEmailTokenRepository tokens){this.users=users;this.encoder=encoder;this.sessions=sessions;this.resets=resets;this.tokens=tokens;}
 public record Create(@NotBlank @Size(max=100) String firstName,@NotBlank @Size(max=100) String lastName,@NotBlank @Email @Size(max=255) String email,@NotBlank @Size(max=72) String password){}
 public record Update(@NotBlank @Size(max=100) String firstName,@NotBlank @Size(max=100) String lastName,@NotNull Boolean active){}
 @GetMapping @Transactional(readOnly=true)
 public ResponseEntity<ApiResponse<Page<AdminContentController.Student>>> list(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size,@RequestParam(defaultValue="") String q,@RequestParam(required=false) Boolean active){
  if(page<0||page>100000||size<1||size>50||q.length()>120)return ResponseEntity.badRequest().body(ApiResponse.error("Invalid filters",null));
  return ResponseEntity.ok(ApiResponse.success("Users",users.searchAccounts(active,"%"+q.strip().toLowerCase(Locale.ROOT)+"%",PageRequest.of(page,size,Sort.by(Sort.Order.desc("createdAt"),Sort.Order.desc("id")))).map(AdminContentController.Student::from)));
 }
 @PostMapping public ResponseEntity<ApiResponse<AdminContentController.Student>> create(@Valid @RequestBody Create r){
  if(!PasswordPolicy.valid(r.password()))return ResponseEntity.badRequest().body(ApiResponse.error(PasswordPolicy.MESSAGE,null));
  String email=r.email().strip().toLowerCase(Locale.ROOT);
  if(users.existsByEmail(email))return ResponseEntity.status(409).body(ApiResponse.error("Email already registered",null));
  User u=new User();u.setEmail(email);u.setFirstName(r.firstName().strip());u.setLastName(r.lastName().strip());u.setRole(UserRole.ROLE_STUDENT);u.setPasswordHash(encoder.encode(r.password()));u.setIsActive(true);u.setIsEmailVerified(false);
  try{return ResponseEntity.status(201).body(ApiResponse.success("Student created",AdminContentController.Student.from(users.saveAndFlush(u))));}catch(org.springframework.dao.DataIntegrityViolationException e){return ResponseEntity.status(409).body(ApiResponse.error("Unable to create student with this email",null));}
 }
 @PutMapping("/{id}") @Transactional public ResponseEntity<ApiResponse<AdminContentController.Student>> update(@PathVariable Long id,@Valid @RequestBody Update r){
  User initial=users.findById(id).orElse(null);
  User u=initial==null?null:users.lockByEmail(initial.getEmail()).orElse(null);
  if(u==null||!id.equals(u.getId())||u.getDeletedAt()!=null||u.getRole()!=UserRole.ROLE_STUDENT)return ResponseEntity.status(404).body(ApiResponse.error("Student not found",null));
  u.setFirstName(r.firstName().strip());u.setLastName(r.lastName().strip());u.setIsActive(r.active());
  if(!r.active()){Instant now=Instant.now();sessions.findAllByUser(u).forEach(t->{if(t.getRevokedAt()==null)t.setRevokedAt(now);});resets.findAllByUserAndUsedAtIsNull(u).forEach(t->t.setUsedAt(now));tokens.findAllByUserAndUsedAtIsNull(u).forEach(t->t.setUsedAt(now));}
  return ResponseEntity.ok(ApiResponse.success("Student updated",AdminContentController.Student.from(users.save(u))));
 }
}
