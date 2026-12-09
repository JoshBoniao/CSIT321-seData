package com.csit321g3.service;

import com.csit321g3.entity.Challenge;
import com.csit321g3.repository.ChallengeRepository;
import com.csit321g3.repository.SubmissionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ChallengeService {

    @Autowired
    private ChallengeRepository challengeRepository;

    @Autowired
    private SubmissionRepository submissionRepository;

    // Raise a new challenge
    @org.springframework.transaction.annotation.Transactional
    public Challenge raiseChallenge(Challenge challenge) {

        if (challenge.getSubmission_id() == null) {
            throw new IllegalArgumentException(
                    "Submission ID is required.");
        }

        if (submissionRepository.findByIdForUpdate(challenge.getSubmission_id()).isEmpty()) {
            throw new IllegalArgumentException(
                    "Submission does not exist.");
        }

        if (challenge.getReason() == null ||
                challenge.getReason().trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Challenge reason is required.");
        }

        // Prevent duplicate pending challenges
        List<Challenge> existingChallenges = challengeRepository.findBySubmissionId(
                challenge.getSubmission_id());

        for (Challenge existing : existingChallenges) {
            if ("PENDING".equals(existing.getStatus())) {
                throw new IllegalArgumentException(
                        "A pending challenge already exists.");
            }
        }

        challenge.setId(null);
        challenge.setReason(challenge.getReason().trim());
        challenge.setStatus("PENDING");
        challenge.setCreated_at(LocalDateTime.now());

        return challengeRepository.save(challenge);
    }

    // Retrieve all challenges
    public List<Challenge> getAllChallenges() {
        return challengeRepository.findAll();
    }

    // Retrieve challenge by ID
    public Challenge getChallengeById(Integer id) {
        return challengeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Challenge not found."));
    }

    // Retrieve challenges by submission ID
    public List<Challenge> getChallengesBySubmissionId(
            Integer submissionId) {

        return challengeRepository
                .findBySubmissionId(submissionId);
    }

    // Retrieve challenges by status
    public List<Challenge> getChallengesByStatus(
            String status) {

        return challengeRepository.findByStatus(status);
    }

    // Approve or reject a challenge
    public Challenge resolveChallenge(
            Integer id, String status) {

        Challenge challenge = getChallengeById(id);

        if (!"PENDING".equals(challenge.getStatus())) {
            throw new IllegalArgumentException(
                    "This challenge has already been resolved.");
        }

        if (!"APPROVED".equals(status) &&
                !"REJECTED".equals(status)) {
            throw new IllegalArgumentException(
                    "Status must be APPROVED or REJECTED.");
        }

        challenge.setStatus(status);

        return challengeRepository.save(challenge);
    }
}