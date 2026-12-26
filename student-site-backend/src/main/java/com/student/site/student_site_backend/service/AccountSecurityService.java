package com.student.site.student_site_backend.service;
import com.student.site.student_site_backend.entity.*;
import com.student.site.student_site_backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.Instant;
import java.util.*;
import java.security.*;
import java.nio.charset.StandardCharsets;
@Service
public class AccountSecurityService {
 private final UserRepository users; private final AccountEmailTokenRepository tokens;
 private final RefreshTokenRepository sessions; private final PasswordResetTokenRepository resets;
 private final PasswordEncoder encoder; private final SecureRandom random=new SecureRandom();
 @Value("${app.mail.local-preview:false}") private boolean preview;
 public AccountSecurityService(UserRepository users, AccountEmailTokenRepository tokens, RefreshTokenRepository sessions, PasswordResetTokenRepository resets, PasswordEncoder encoder) {this.users=users;this.tokens=tokens;this.sessions=sessions;this.resets=resets;this.encoder=encoder;}
 private String hash(String raw) {try {return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8)));} catch(NoSuchAlgorithmException e){throw new IllegalStateException(e);}}
 private User active(String email) {return users.lockByEmail(email).filter(u->Boolean.TRUE.equals(u.getIsActive())&&u.getDeletedAt()==null).orElse(null);}
 private boolean passwordOk(User u,String p) {return u!=null && p.getBytes(StandardCharsets.UTF_8).length<=72 && encoder.matches(p,u.getPasswordHash());}
 private boolean issue(User u,String target,String purpose) {
  if(!preview)return false;
  Instant now=Instant.now(); var pending=tokens.findAllByUserAndUsedAtIsNull(u);
  if(pending.stream().anyMatch(t->purpose.equals(t.getPurpose())&&t.getCreatedAt().isAfter(now.minusSeconds(60))))return false;
  pending.stream().filter(t->purpose.equals(t.getPurpose())).forEach(t->t.setUsedAt(now));
  byte[] bytes=new byte[32];random.nextBytes(bytes);String raw=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  AccountEmailToken t=new AccountEmailToken();t.setUser(u);t.setTargetEmail(target);t.setPurpose(purpose);t.setTokenHash(hash(raw));t.setCreatedAt(now);t.setExpiresAt(now.plusSeconds(900));tokens.save(t);
  TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization(){public void afterCommit(){System.out.println("LOCAL ONLY "+purpose+" email to "+target+": http://localhost:3000/verify-email#token="+raw);}});return true;
 }
 public static class AccountRequestException extends RuntimeException { public AccountRequestException(String message){super(message);} }
 public record PendingEmail(String email, Instant expiresAt) {}
 @Transactional public PendingEmail pendingEmail(String email) {
  User u=active(email); if(u==null)return null;
  return tokens.findAllByUserAndUsedAtIsNull(u).stream().filter(t->"CHANGE".equals(t.getPurpose())&&t.getExpiresAt().isAfter(Instant.now())).max(Comparator.comparing(AccountEmailToken::getCreatedAt)).map(t->new PendingEmail(t.getTargetEmail(),t.getExpiresAt())).orElse(null);
 }
 @Transactional public boolean cancelEmail(String email) {
  User u=active(email); if(u==null)return false;
  tokens.findAllByUserAndUsedAtIsNull(u).stream().filter(t->"CHANGE".equals(t.getPurpose())).forEach(t->t.setUsedAt(Instant.now())); return true;
 }
 @Transactional public boolean verifyRequest(String email) {User u=active(email);return u!=null&&!Boolean.TRUE.equals(u.getIsEmailVerified())&&issue(u,u.getEmail(),"VERIFY");}
 @Transactional public boolean changeEmail(String email,String password,String target) {User u=active(email);target=target.trim().toLowerCase(Locale.ROOT);if(!passwordOk(u,password))throw new AccountRequestException("Your current password is incorrect."); if(users.existsByEmail(target))throw new AccountRequestException("Choose a different email address."); if(!issue(u,target,"CHANGE"))throw new AccountRequestException("Please wait before requesting another link, or try again later."); return true;}
 @Transactional public boolean changePassword(String email,String current,String next) {User u=active(email);if(!passwordOk(u,current))throw new AccountRequestException("Your current password is incorrect."); if(!PasswordPolicy.valid(next))throw new AccountRequestException(PasswordPolicy.MESSAGE); if(encoder.matches(next,u.getPasswordHash()))throw new AccountRequestException("Choose a password different from your current password.");u.setPasswordHash(encoder.encode(next));invalidate(u);return true;}
 private void invalidate(User u) {Instant now=Instant.now();sessions.findAllByUser(u).forEach(t->{if(t.getRevokedAt()==null)t.setRevokedAt(now);});resets.findAllByUserAndUsedAtIsNull(u).forEach(t->t.setUsedAt(now));tokens.findAllByUserAndUsedAtIsNull(u).forEach(t->t.setUsedAt(now));}
 @Transactional public String confirm(String raw) {
  var initial=tokens.findByTokenHash(hash(raw)).orElse(null);if(initial==null)return null;
  User u=active(initial.getUser().getEmail());if(u==null)return null;
  var t=tokens.findAllByUserAndUsedAtIsNull(u).stream().filter(x->x.getId().equals(initial.getId())&&x.getExpiresAt().isAfter(Instant.now())).findFirst().orElse(null);if(t==null)return null;
  if("VERIFY".equals(t.getPurpose())){if(!u.getEmail().equals(t.getTargetEmail()))return null;u.setIsEmailVerified(true);t.setUsedAt(Instant.now());}
  else if("CHANGE".equals(t.getPurpose())){if(users.existsByEmail(t.getTargetEmail()))return null;u.setEmail(t.getTargetEmail());u.setIsEmailVerified(true);invalidate(u);}
  else return null;return t.getPurpose();
 }
}
