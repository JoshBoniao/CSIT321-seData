package com.csit321g3.service;

import com.csit321g3.entity.Submission;
import com.csit321g3.repository.SubmissionRepository;
import com.csit321g3.repository.AssignmentRepository;
import com.csit321g3.repository.EnrollmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Path;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SubmissionService {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private AttachmentStorageService attachmentStorageService;

    @Autowired
    private AssignmentRepository assignments;

    @Autowired
    private EnrollmentRepository enrollments;

    // Create a text-only submission with consent
    public Submission submit(
            Submission submission,
            boolean consentGiven) {

        return submit(submission, null, consentGiven);
    }

    // Create a submission with consent and an optional attachment
    public Submission submit(
            Submission submission,
            MultipartFile attachment,
            boolean consentGiven) {

        if (!consentGiven) {
            throw new IllegalArgumentException(
                    "Consent is required before submitting your work.");
        }

        if (submission.getAssignment_id() == null ||
                submission.getStudent_id() == null) {

            throw new IllegalArgumentException(
                    "Assignment ID and Student ID are required.");
        }

        boolean hasContent = submission.getContent() != null &&
                !submission.getContent().isBlank();

        boolean hasAttachment = attachment != null &&
                !attachment.isEmpty();

        if (!hasContent && !hasAttachment) {
            throw new IllegalArgumentException(
                    "Provide a written response or attach a file.");
        }

        var assignment = assignments.findById(submission.getAssignment_id().longValue())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found."));
        if (assignment.getClassroomId() == null
                || !enrollments.isEnrolled(assignment.getClassroomId(), submission.getStudent_id())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not enrolled in this classroom.");
        }
        if (assignment.getDueDate() != null && Instant.now().isAfter(assignment.getDueDate())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "The submission deadline has passed.");
        }

        LocalDateTime currentTime = LocalDateTime.now();

        submission.setId(null);
        submission.setSubmitted_at(currentTime);
        submission.setConsent_at(currentTime);

        // Retention begins after grade finalization
        submission.setDelete_after(null);

        submission.setContent(
                hasContent
                        ? submission.getContent().trim()
                        : "");

        // Reset client-supplied attachment metadata
        submission.setAttachment_name(null);
        submission.setAttachment_path(null);
        submission.setAttachment_type(null);
        submission.setAttachment_size(null);

        String storedFilename = null;

        try {
            if (hasAttachment) {

                attachmentStorageService.validateFile(attachment);

                storedFilename = attachmentStorageService.storeFile(attachment);

                submission.setAttachment_name(
                        attachmentStorageService
                                .getOriginalFilename(attachment));

                submission.setAttachment_path(storedFilename);

                submission.setAttachment_type(
                        attachment.getContentType());

                submission.setAttachment_size(
                        attachment.getSize());
            }

            return submissionRepository.save(submission);

        } catch (IOException exception) {

            cleanupFailedAttachment(storedFilename);

            throw new IllegalStateException(
                    "Unable to store the attachment.",
                    exception);

        } catch (RuntimeException exception) {

            cleanupFailedAttachment(storedFilename);

            throw exception;
        }
    }

    private void cleanupFailedAttachment(
            String storedFilename) {

        if (storedFilename == null) {
            return;
        }

        try {
            attachmentStorageService.deleteFile(storedFilename);

        } catch (IOException exception) {

            java.util.logging.Logger
                    .getLogger(SubmissionService.class.getName())
                    .log(
                            java.util.logging.Level.SEVERE,
                            "Failed to clean up attachment.",
                            exception);
        }
    }

    // Retrieve all submissions
    public List<Submission> getAllSubmissions() {
        return submissionRepository.findAll();
    }

    // Retrieve a specific submission
    public Submission getSubmissionById(Integer id) {
        return submissionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Submission not found."));
    }

    // Retrieve a submission's stored attachment
    public Path getSubmissionAttachment(Integer id)
            throws IOException {

        Submission submission = getSubmissionById(id);

        String storedFilename = submission.getAttachment_path();

        if (storedFilename == null ||
                storedFilename.isBlank()) {

            throw new IllegalArgumentException(
                    "This submission has no attachment.");
        }

        return attachmentStorageService.getFile(
                storedFilename);
    }

    // Delete a submission and its attachment
    public void deleteSubmission(Integer id) {

        Submission submission = getSubmissionById(id);

        String storedFilename = submission.getAttachment_path();

        submissionRepository.delete(submission);

        if (storedFilename != null &&
                !storedFilename.isBlank()) {

            try {
                attachmentStorageService.deleteFile(
                        storedFilename);

            } catch (IOException exception) {

                throw new IllegalStateException(
                        "Submission deleted, but attachment cleanup failed.",
                        exception);
            }
        }
    }
}