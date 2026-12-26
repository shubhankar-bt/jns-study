package com.student.site.student_site_backend.dto;

import com.student.site.student_site_backend.entity.Attachment;

/** Read-only metadata for a visible attachment and its parent article. */
public record StudyMaterialResponse(PostResponse post, AttachmentResponse attachment) {
    public static StudyMaterialResponse fromEntity(Attachment attachment) {
        return new StudyMaterialResponse(PostResponse.fromEntity(attachment.getPost()), AttachmentResponse.fromEntity(attachment));
    }
}
