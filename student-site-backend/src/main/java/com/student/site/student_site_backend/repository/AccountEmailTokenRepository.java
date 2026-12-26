package com.student.site.student_site_backend.repository;
import com.student.site.student_site_backend.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface AccountEmailTokenRepository extends JpaRepository<AccountEmailToken,Long> {
 Optional<AccountEmailToken> findByTokenHash(String hash);
 List<AccountEmailToken> findAllByUserAndUsedAtIsNull(User user);
}
