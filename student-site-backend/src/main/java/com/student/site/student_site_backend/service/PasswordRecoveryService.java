package com.student.site.student_site_backend.service;

import com.student.site.student_site_backend.entity.*;
import com.student.site.student_site_backend.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import java.time.Instant;
import java.security.SecureRandom;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Service
public class PasswordRecoveryService {
    private final UserRepository users;
    private final PasswordResetTokenRepository tokens;
    private final RefreshTokenRepository sessions;
    private final PasswordEncoder encoder;
    private final SecureRandom random = new SecureRandom();
    @Value("${app.mail.local-preview:false}") private boolean preview;
    public PasswordRecoveryService(UserRepository users, PasswordResetTokenRepository tokens, RefreshTokenRepository sessions, PasswordEncoder encoder) {
        this.users=users; this.tokens=tokens; this.sessions=sessions; this.encoder=encoder;
    }
    private String hash(String raw) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8))); }
        catch (java.security.NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    @Transactional
    public void request(String email) {
        if (!preview) return; // No delivery configured: never generate undeliverable tokens.
        users.lockByEmail(email.trim().toLowerCase(Locale.ROOT)).filter(u -> Boolean.TRUE.equals(u.getIsActive()) && u.getDeletedAt()==null).ifPresent(u -> {
            Instant now=Instant.now();
            var outstanding=tokens.findAllByUserAndUsedAtIsNull(u);
            if(outstanding.stream().anyMatch(t -> t.getCreatedAt().isAfter(now.minusSeconds(60)))) return;
            outstanding.forEach(t -> t.setUsedAt(now));
            byte[] bytes=new byte[32]; random.nextBytes(bytes);
            String raw=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
            PasswordResetToken token=new PasswordResetToken(); token.setUser(u); token.setTokenHash(hash(raw)); token.setExpiresAt(now.plusSeconds(900)); tokens.save(token);
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization(){
                @Override public void afterCommit(){ System.out.println("LOCAL ONLY password reset: http://localhost:3000/reset-password#token="+raw); }
            });
        });
    }
    @Transactional
    public boolean reset(String raw,String password) {
        if(!PasswordPolicy.valid(password)) return false;
        var initial=tokens.findByTokenHash(hash(raw)).orElse(null);
        if(initial==null) return false;
        var user=users.lockByEmail(initial.getUser().getEmail()).orElse(null);
        if(user==null || !Boolean.TRUE.equals(user.getIsActive()) || user.getDeletedAt()!=null) return false;
        // Re-read under user lock using a fresh database query, not cached entity state.
        var valid=tokens.findAllByUserAndUsedAtIsNull(user).stream().filter(t -> t.getId().equals(initial.getId()) && t.getExpiresAt().isAfter(Instant.now())).findFirst();
        if(valid.isEmpty()) return false;
        Instant now=Instant.now();
        user.setPasswordHash(encoder.encode(password)); user.setFailedLoginAttempts(0); user.setLockedUntil(null);
        tokens.findAllByUserAndUsedAtIsNull(user).forEach(t -> t.setUsedAt(now));
        sessions.findAllByUser(user).forEach(t -> {if(t.getRevokedAt()==null)t.setRevokedAt(now);});
        return true;
    }
}
