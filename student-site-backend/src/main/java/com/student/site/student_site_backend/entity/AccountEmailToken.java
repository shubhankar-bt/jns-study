package com.student.site.student_site_backend.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
@Entity @Table(name="account_email_tokens") @Getter @Setter @NoArgsConstructor
public class AccountEmailToken {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(fetch=FetchType.LAZY,optional=false) @JoinColumn(name="user_id") private User user;
 @Column(name="token_hash") private String tokenHash;
 @Column(name="target_email") private String targetEmail;
 private String purpose;
 @Column(name="expires_at") private Instant expiresAt;
 @Column(name="created_at") private Instant createdAt;
 @Column(name="used_at") private Instant usedAt;
}
