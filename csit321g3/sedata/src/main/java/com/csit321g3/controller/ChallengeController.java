package com.csit321g3.controller;

import com.csit321g3.security.ClassroomAccess;
import com.csit321g3.entity.Challenge;
import com.csit321g3.service.ChallengeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/challenges")
public class ChallengeController {
    @Autowired
    private ClassroomAccess access;

    @Autowired
    private ChallengeService challengeService;

    // Raise a new challenge
    @PostMapping("/post")
    public ResponseEntity<?> raiseChallenge(
            @RequestBody Challenge challenge) {
        access.requireStudent();
        access.require(access.canReadSubmission(challenge.getSubmission_id()));

        try {
            return ResponseEntity.status(201)
                    .body(challengeService.raiseChallenge(challenge));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Retrieve all challenges
    @GetMapping("/get")
    public List<Challenge> getAllChallenges() {
        return challengeService.getAllChallenges().stream()
                .filter(challenge -> access.canReadSubmission(challenge.getSubmission_id())).toList();
    }

    // Retrieve challenge by ID
    @GetMapping("/get/{id}")
    public ResponseEntity<?> getChallengeById(
            @PathVariable Integer id) {

        try {
            return ResponseEntity.ok(
                    readableChallenge(id));

        } catch (RuntimeException e) {
            if ("Challenge not found.".equals(e.getMessage())) {
                return ResponseEntity.notFound().build();
            }
            throw e;
        }
    }

    // Retrieve challenges by submission ID
    @GetMapping("/submission/{submissionId}")
    public List<Challenge> getChallengesBySubmissionId(
            @PathVariable Integer submissionId) {
        access.require(access.canReadSubmission(submissionId));

        return challengeService
                .getChallengesBySubmissionId(submissionId);
    }

    // Retrieve challenges by status
    @GetMapping("/status/{status}")
    public List<Challenge> getChallengesByStatus(
            @PathVariable String status) {

        return challengeService.getChallengesByStatus(status).stream()
                .filter(challenge -> access.canReadSubmission(challenge.getSubmission_id())).toList();
    }

    // Approve or reject a challenge
    @PutMapping("/resolve/{id}")
    public ResponseEntity<?> resolveChallenge(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {

        try {
            access.requireTeacher();
            readableChallenge(id);
            String status = request.get("status");

            return ResponseEntity.ok(
                    challengeService.resolveChallenge(id, status));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (RuntimeException e) {
            if ("Challenge not found.".equals(e.getMessage())) {
                return ResponseEntity.notFound().build();
            }
            throw e;
        }
    }
    private Challenge readableChallenge(Integer id) {
        Challenge challenge = challengeService.getChallengeById(id);
        access.require(access.canReadSubmission(challenge.getSubmission_id()));
        return challenge;
    }
}
