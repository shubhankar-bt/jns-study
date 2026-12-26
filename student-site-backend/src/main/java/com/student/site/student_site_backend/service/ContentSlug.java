package com.student.site.student_site_backend.service;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;
/** Keep existing ASCII routes and generate a stable ASCII identifier for Unicode titles. */
public final class ContentSlug {
    private ContentSlug() {}
    public static String generate(String text, String prefix) {
        String normalized = Normalizer.normalize(text.strip(), Normalizer.Form.NFC);
        String ascii = normalized.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("^-+|-+$", "");
        if (!ascii.isEmpty() && normalized.chars().allMatch(c -> c < 128)) return ascii;
        return prefix + "-" + UUID.nameUUIDFromBytes(normalized.getBytes(StandardCharsets.UTF_8));
    }
}
