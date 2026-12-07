
package com.csit321g3.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class AttachmentStorageService {

    private static final long MAX_FILE_SIZE = 10L * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "docx", "txt");

    private final Path uploadDirectory;

    public AttachmentStorageService(
            @Value("${app.upload.dir:uploads/submissions}") String uploadDirectory) {

        this.uploadDirectory = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();
    }

    public String getOriginalFilename(MultipartFile file) {

        String filename = file.getOriginalFilename();

        if (filename == null || filename.isBlank()) {
            throw new IllegalArgumentException(
                    "Invalid filename.");
        }

        filename = filename.replace('\\', '/');

        filename = filename.substring(
                filename.lastIndexOf('/') + 1);

        if (filename.isBlank()
                || filename.length() > 255
                || filename.chars().anyMatch(Character::isISOControl)) {

            throw new IllegalArgumentException(
                    "Invalid filename.");
        }

        return filename;
    }

    public void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                    "The attachment is empty.");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "File size must not exceed 10 MB.");
        }

        String filename = getOriginalFilename(file);
        String extension = getExtension(filename);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException(
                    "Only PDF, DOCX, and TXT files are allowed.");
        }
    }

    public String storeFile(MultipartFile file)
            throws IOException {

        validateFile(file);

        Files.createDirectories(uploadDirectory);

        String originalFilename = getOriginalFilename(file);
        String extension = getExtension(originalFilename);

        String storedFilename = UUID.randomUUID() + "." + extension;

        Path destination = resolveFile(storedFilename);

        try (InputStream inputStream = file.getInputStream()) {

            Files.copy(inputStream, destination);

        } catch (IOException exception) {

            Files.deleteIfExists(destination);
            throw exception;
        }

        return storedFilename;
    }

    public Path getFile(String storedFilename)
            throws IOException {

        Path file = resolveFile(storedFilename);

        if (!Files.isRegularFile(
                file,
                java.nio.file.LinkOption.NOFOLLOW_LINKS) || !Files.isReadable(file)) {

            throw new IOException(
                    "Attachment not found.");
        }

        return file;
    }

    public void deleteFile(String storedFilename)
            throws IOException {

        if (storedFilename == null
                || storedFilename.isBlank()) {
            return;
        }

        Files.deleteIfExists(resolveFile(storedFilename));
    }

    private Path resolveFile(String storedFilename) {

        if (storedFilename == null
                || !storedFilename.matches(
                        "[a-f0-9-]{36}\\.(pdf|docx|txt)")) {

            throw new IllegalArgumentException(
                    "Invalid attachment reference.");
        }

        Path resolvedPath = uploadDirectory
                .resolve(storedFilename)
                .normalize();

        if (!resolvedPath.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException(
                    "Invalid attachment path.");
        }

        return resolvedPath;
    }

    private String getExtension(String filename) {

        int dotIndex = filename.lastIndexOf('.');

        if (dotIndex < 0
                || dotIndex == filename.length() - 1) {

            return "";
        }

        return filename.substring(dotIndex + 1)
                .toLowerCase(Locale.ROOT);
    }
}