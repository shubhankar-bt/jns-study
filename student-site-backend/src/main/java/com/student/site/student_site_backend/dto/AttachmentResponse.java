package com.student.site.student_site_backend.dto;

import com.student.site.student_site_backend.entity.Attachment;
import lombok.Builder;
import lombok.Getter;

/**
 * Data Transfer Object (DTO) representing file metadata sent to the client.
 *
 * <p>Notice that we explicitly exclude returning a full {@code PostResponse}
 * object here, opting to return only the {@code postId}. This prevents
 * infinite recursion loops during JSON serialization and keeps the payload
 * incredibly lightweight.</p>
 */
@Getter
@Builder
public class AttachmentResponse {

    private final Long id;
    private final Long postId;
    private final String fileName;
    private final String fileUrl;
    private final String fileType;
    private final Long fileSize;

    /**
     * Factory method to map a JPA {@link Attachment} entity to its response DTO.
     *
     * @param attachment the persistent entity
     * @return the mapped response object
     */
    public static AttachmentResponse fromEntity(Attachment attachment) {
        return AttachmentResponse.builder()
                .id(attachment.getId())
                .postId(attachment.getPost().getId())
                .fileName(attachment.getFileName())
                .fileUrl(attachment.getFileUrl().startsWith("r2:") ? "/api/v1/attachments/file/" + attachment.getId() : attachment.getFileUrl())
                .fileType(attachment.getFileType())
                .fileSize(attachment.getFileSize())
                .build();
    }
}