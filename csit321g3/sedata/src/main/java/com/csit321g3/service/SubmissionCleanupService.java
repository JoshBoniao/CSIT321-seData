package com.csit321g3.service;

import com.csit321g3.entity.Submission;
import com.csit321g3.repository.SubmissionRepository;
import com.csit321g3.repository.ScoreHistoryRepository;
import com.csit321g3.repository.ChallengeRepository;
import com.csit321g3.repository.AiEvaluationRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.io.IOException;

@Service
public class SubmissionCleanupService {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private ScoreHistoryRepository scoreHistoryRepository;

    @Autowired
    private ChallengeRepository challengeRepository;

    @Autowired
    private AiEvaluationRepository aiEvaluationRepository;

    @Autowired
    private AttachmentStorageService attachmentStorageService;

    // Remove submission and its associated data
    @Transactional(propagation = Propagation.MANDATORY)
    public void deleteSubmissionData(Integer submissionId) {

        if (submissionId == null || submissionId <= 0) {
            throw new IllegalArgumentException(
                    "A valid submission ID is required.");
        }

        Submission submission = submissionRepository
                .findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Submission not found."));

        String storedFilename = submission.getAttachment_path();

        // Delete dependent records in foreign key order
        scoreHistoryRepository.deleteBySubmissionId(
                submissionId);

        challengeRepository.deleteBySubmissionId(
                submissionId);

        aiEvaluationRepository.deleteBySubmissionId(
                submissionId);

        // Delete the original submission
        submissionRepository.delete(submission);

        // Execute pending database operations
        submissionRepository.flush();

        // Remove the associated attachment
        if (storedFilename != null &&
                !storedFilename.isBlank()) {

            try {
                attachmentStorageService.deleteFile(
                        storedFilename);

            } catch (IOException exception) {

                throw new IllegalStateException(
                        "Unable to delete submission attachment.",
                        exception);
            }
        }
    }
}