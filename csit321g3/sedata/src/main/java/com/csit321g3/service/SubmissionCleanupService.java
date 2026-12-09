package com.csit321g3.service;

import com.csit321g3.entity.AttachmentDeletion;
import com.csit321g3.entity.DeletionRequest;
import com.csit321g3.entity.Submission;
import com.csit321g3.repository.AiEvaluationRepository;
import com.csit321g3.repository.AttachmentDeletionRepository;
import com.csit321g3.repository.ChallengeRepository;
import com.csit321g3.repository.DeletionRequestRepository;
import com.csit321g3.repository.ScoreHistoryRepository;
import com.csit321g3.repository.SubmissionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import java.io.IOException;
import java.time.LocalDateTime;

@Service
public class SubmissionCleanupService {
    private final SubmissionRepository submissions;
    private final ScoreHistoryRepository scores;
    private final ChallengeRepository challenges;
    private final AiEvaluationRepository evaluations;
    private final DeletionRequestRepository requests;
    private final AttachmentDeletionRepository attachments;
    private final AttachmentStorageService storage;

    public SubmissionCleanupService(SubmissionRepository submissions, ScoreHistoryRepository scores,
            ChallengeRepository challenges, AiEvaluationRepository evaluations,
            DeletionRequestRepository requests, AttachmentDeletionRepository attachments,
            AttachmentStorageService storage) {
        this.submissions = submissions;
        this.scores = scores;
        this.challenges = challenges;
        this.evaluations = evaluations;
        this.requests = requests;
        this.attachments = attachments;
        this.storage = storage;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void deleteSubmissionData(Integer submissionId) {
        Submission submission = submissions.findByIdForUpdate(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission not found."));
        deleteSubmission(submission);
    }

    @Transactional
    public void deleteByTeacher(Integer submissionId, Integer teacherId) {
        var request = requests.findBySubmissionIdForUpdate(submissionId);
        request.ifPresent(receipt -> complete(receipt, teacherId));
        deleteSubmissionData(submissionId);
    }

    @Transactional
    public void purgeExpired(Integer submissionId, LocalDateTime cutoff) {
        // Match the lock order used by deletion-request approval.
        var request = requests.findBySubmissionIdForUpdate(submissionId);
        var submission = submissions.findByIdForUpdate(submissionId).orElse(null);
        if (submission == null || submission.getDelete_after() == null
                || submission.getDelete_after().isAfter(cutoff)) {
            return;
        }

        request.ifPresent(receipt -> complete(receipt, null));
        deleteSubmission(submission);
    }

    private void complete(DeletionRequest request, Integer teacherId) {
        request.setSubmission_id(null);
        request.setStatus(DeletionRequest.COMPLETED);
        request.setProcessed_at(LocalDateTime.now());
        request.setProcessed_by(teacherId);
        requests.saveAndFlush(request);
    }

    private void deleteSubmission(Submission submission) {
        Integer submissionId = submission.getId();
        scores.deleteBySubmissionId(submissionId);
        challenges.deleteBySubmissionId(submissionId);
        evaluations.deleteBySubmissionId(submissionId);
        String filename = submission.getAttachment_path();
        if (filename != null && !filename.isBlank()) {
            // Persist the retry before removing the only reference to the attachment.
            attachments.save(new AttachmentDeletion(filename));
        }
        submissions.delete(submission);
    }

    @Transactional(rollbackFor = IOException.class)
    public void deleteQueuedAttachment(String filename) throws IOException {
        var queued = attachments.findByFilenameForUpdate(filename);
        if (queued.isPresent()) {
            storage.deleteFile(filename);
            attachments.delete(queued.get());
        }
    }
}
