package com.student.site.student_site_backend.service;

import java.net.URI;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.*;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.core.sync.RequestBody;

@Service
public class R2StorageService {
    @Value("${storage.r2.endpoint:}") private String endpoint;
    @Value("${storage.r2.bucket:}") private String bucket;
    @Value("${storage.r2.access-key:}") private String accessKey;
    @Value("${storage.r2.secret-key:}") private String secretKey;
    private StaticCredentialsProvider credentials() {
        if (endpoint.isBlank() || bucket.isBlank() || accessKey.isBlank() || secretKey.isBlank())
            throw new IllegalStateException("R2 storage is not configured");
        return StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey));
    }
    private S3Client client() {
        return S3Client.builder().credentialsProvider(credentials()).endpointOverride(URI.create(endpoint))
            .region(Region.of("auto")).forcePathStyle(true)
            .requestChecksumCalculation(software.amazon.awssdk.core.checksums.RequestChecksumCalculation.WHEN_REQUIRED)
            .responseChecksumValidation(software.amazon.awssdk.core.checksums.ResponseChecksumValidation.WHEN_REQUIRED).build();
    }
    public void upload(String key, byte[] data) {
        try (var client = client()) {
            client.putObject(PutObjectRequest.builder().bucket(bucket).key(key).contentType("application/pdf").build(), RequestBody.fromBytes(data));
        }
    }
    public void delete(String key) {
        try (var client = client()) { client.deleteObject(DeleteObjectRequest.builder().bucket(bucket).key(key).build()); }
    }
    public URI signedUrl(String key, boolean download) {
        try (var signer = S3Presigner.builder().credentialsProvider(credentials()).endpointOverride(URI.create(endpoint))
                .region(Region.of("auto")).serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).checksumValidationEnabled(false).build()).build()) {
            var get = GetObjectRequest.builder().bucket(bucket).key(key).responseContentType("application/pdf")
                .responseContentDisposition(download ? "attachment" : "inline").build();
            return URI.create(signer.presignGetObject(GetObjectPresignRequest.builder().signatureDuration(Duration.ofMinutes(5)).getObjectRequest(get).build()).url().toString());
        }
    }
}
