package com.student.site.student_site_backend.service;
import java.nio.charset.StandardCharsets;
public final class PasswordPolicy {
 private PasswordPolicy() {}
 public static final String MESSAGE = "Use at least 8 characters, including an uppercase letter, a lowercase letter, a number and a special character. Choose a shorter password if needed.";
 public static boolean valid(String p) {return p!=null && p.length()>=8 && p.getBytes(StandardCharsets.UTF_8).length<=72 && p.matches("(?s).*[A-Z].*") && p.matches("(?s).*[a-z].*") && p.matches("(?s).*[0-9].*") && p.matches("(?s).*[^A-Za-z0-9\\s].*");}
}
