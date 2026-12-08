package com.csit321g3.service;

import com.csit321g3.entity.ScoreHistory;
import com.csit321g3.entity.Challenge;
import com.csit321g3.repository.ScoreHistoryRepository;
import com.csit321g3.repository.SubmissionRepository;
import com.csit321g3.repository.ChallengeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.csit321g3.entity.Assignment;
import com.csit321g3.entity.Submission;
import com.csit321g3.repository.AssignmentRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ScoreHistoryService {

        @Autowired
        private ScoreHistoryRepository scoreHistoryRepository;

        @Autowired
        private SubmissionRepository submissionRepository;

        @Autowired
        private ChallengeRepository challengeRepository;

        @Autowired
        private AssignmentRepository assignmentRepository;

        // Finalize a score
        @Transactional
        public ScoreHistory finalizeScore(ScoreHistory scoreHistory) {

                if (scoreHistory.getSubmission_id() == null) {
                        throw new IllegalArgumentException(
                                        "Submission ID is required.");
                }

                Submission submission = submissionRepository
                                .findById(scoreHistory.getSubmission_id())
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Submission does not exist."));

                if (scoreHistory.getFinal_score() == null ||
                                scoreHistory.getFinal_score()
                                                .compareTo(BigDecimal.ZERO) < 0) {
                        throw new IllegalArgumentException(
                                        "Final score must be non-negative.");
                }

                if (scoreHistory.getScored_by() == null ||
                                scoreHistory.getScored_by().trim().isEmpty()) {
                        throw new IllegalArgumentException(
                                        "Scorer is required.");
                }

                // Validate challenge if provided
                if (scoreHistory.getChallenge_id() != null) {

                        Challenge challenge = challengeRepository
                                        .findById(scoreHistory.getChallenge_id())
                                        .orElseThrow(() -> new IllegalArgumentException(
                                                        "Challenge does not exist."));

                        if (!scoreHistory.getSubmission_id()
                                        .equals(challenge.getSubmission_id())) {
                                throw new IllegalArgumentException(
                                                "Challenge does not belong to this submission.");
                        }

                        if (!"APPROVED".equals(challenge.getStatus())) {
                                throw new IllegalArgumentException(
                                                "Challenge must be approved first.");
                        }

                        if (!scoreHistoryRepository.findByChallengeId(
                                        challenge.getId()).isEmpty()) {
                                throw new IllegalArgumentException(
                                                "A score has already been finalized for this challenge.");
                        }
                }

                // Always create a new record
                scoreHistory.setId(null);

                scoreHistory.setScored_by(
                                scoreHistory.getScored_by().trim());

                // Generate the finalization timestamp
                LocalDateTime finalizedAt = LocalDateTime.now();

                scoreHistory.setFinalized_at(finalizedAt);

                // Retrieve the assignment's retention policy
                Assignment assignment = assignmentRepository
                                .findById(submission.getAssignment_id().longValue())
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Associated assignment does not exist."));

                // Validate the retention period
                Integer retentionDays = assignment.getRetentionDays();

                if (retentionDays == null ||
                                retentionDays < 1 ||
                                retentionDays > 365) {

                        throw new IllegalStateException(
                                        "Invalid assignment retention period.");
                }

                // Start retention after the first grade finalization
                if (submission.getDelete_after() == null) {

                        submission.setDelete_after(
                                        finalizedAt.plusDays(retentionDays));

                        submissionRepository.save(submission);
                }

                // Save the finalized score
                return scoreHistoryRepository.save(scoreHistory);
        }

        // Retrieve all score history records
        public List<ScoreHistory> getAllScoreHistory() {
                return scoreHistoryRepository.findAll();
        }

        // Retrieve a specific score history record
        public ScoreHistory getScoreHistoryById(Integer id) {
                return scoreHistoryRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException(
                                                "Score history not found."));
        }

        // Retrieve score history by submission ID
        public List<ScoreHistory> getScoreHistoryBySubmissionId(
                        Integer submissionId) {

                return scoreHistoryRepository
                                .findBySubmissionId(submissionId);
        }

        // Retrieve score history by challenge ID
        public List<ScoreHistory> getScoreHistoryByChallengeId(
                        Integer challengeId) {

                return scoreHistoryRepository
                                .findByChallengeId(challengeId);
        }

        // Retrieve the latest finalized score
        public ScoreHistory getLatestScore(Integer submissionId) {

                List<ScoreHistory> history = scoreHistoryRepository
                                .findBySubmissionId(submissionId);

                if (history.isEmpty()) {
                        throw new RuntimeException(
                                        "No finalized score found.");
                }

                return history.get(0);
        }
}