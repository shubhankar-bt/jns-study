package com.student.site.student_site_backend.controller;
import com.student.site.student_site_backend.dto.*;
import com.student.site.student_site_backend.entity.*;
import com.student.site.student_site_backend.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.*;
import java.util.*;
@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@Transactional(readOnly=true)
public class AdminContentController {
 private final PostRepository posts; private final UserRepository users; private final AttachmentRepository attachments;
 public AdminContentController(PostRepository posts, UserRepository users, AttachmentRepository attachments) {this.posts=posts;this.users=users;this.attachments=attachments;}
 @GetMapping("/posts") public ApiResponse<Page<PostResponse>> posts(@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="50") int size,@RequestParam(defaultValue="") String q,@RequestParam(required=false) PostStatus status,@RequestParam(required=false) Long category) {if(page<0||size<1||size>50||q.length()>255)throw new IllegalArgumentException();return ApiResponse.success("Posts",posts.searchAdmin(status,category,"%"+q.trim().toLowerCase(Locale.ROOT)+"%",PageRequest.of(page,size,Sort.by(Sort.Order.desc("createdAt"),Sort.Order.desc("id")))).map(PostResponse::fromEntity));}
 @GetMapping("/posts/{id}") public ApiResponse<PostResponse> post(@PathVariable Long id){return ApiResponse.success("Post",posts.findById(id).filter(p->p.getDeletedAt()==null).map(PostResponse::fromEntity).orElseThrow(()->new IllegalArgumentException("Post not found")));}
 @GetMapping("/attachments") public ApiResponse<List<AttachmentResponse>> attachments() {return ApiResponse.success("Attachments",attachments.findAll().stream().filter(a->a.getPost().getDeletedAt()==null).map(AttachmentResponse::fromEntity).toList());}
 public record Student(Long id,String email,String firstName,String lastName,UserRole role,Boolean active) {static Student from(User u){return new Student(u.getId(),u.getEmail(),u.getFirstName(),u.getLastName(),u.getRole(),u.getIsActive());}}

 @GetMapping("/stats") public ApiResponse<Map<String,Long>> stats(){return ApiResponse.success("Statistics",Map.of("posts",posts.countByDeletedAtIsNull(),"published",posts.countByStatusAndDeletedAtIsNull(PostStatus.PUBLISHED),"drafts",posts.countByStatusAndDeletedAtIsNull(PostStatus.DRAFT),"students",users.countByRoleAndDeletedAtIsNull(UserRole.ROLE_STUDENT)));}
}
