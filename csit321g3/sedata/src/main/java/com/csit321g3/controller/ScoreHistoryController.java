package com.csit321g3.controller;

import com.csit321g3.security.ClassroomAccess;
import com.csit321g3.entity.ScoreHistory;
import com.csit321g3.service.ScoreHistoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/score-history")
public class ScoreHistoryController {
    @Autowired
    private ClassroomAccess access;

    @Autowired
    private ScoreHistoryService scoreHistoryService;

    // Finalize a score
    @PostMapping("/post")
    public ResponseEntity<?> finalizeScore(
            @RequestBody ScoreHistory scoreHistory) {
        access.requireGradingAccess(scoreHistory.getSubmission_id());
        scoreHistory.setScored_by("TEACHER");

        try {
            return ResponseEntity.status(201)
                    .body(scoreHistoryService
                            .finalizeScore(scoreHistory));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Retrieve all score history records
    @GetMapping("/get")
    public List<ScoreHistory> getAllScoreHistory() {
        return scoreHistoryService.getAllScoreHistory().stream()
                .filter(score -> access.canReadSubmission(score.getSubmission_id())).toList();
    }

    // Retrieve score history by ID
    @GetMapping("/get/{id}")
    public ResponseEntity<?> getScoreHistoryById(
            @PathVariable Integer id) {

        try {
            ScoreHistory score = scoreHistoryService.getScoreHistoryById(id);
            access.require(access.canReadSubmission(score.getSubmission_id()));
            return ResponseEntity.ok(score);

        } catch (RuntimeException e) {
            if ("Score history not found.".equals(e.getMessage())) {
                return ResponseEntity.notFound().build();
            }
            throw e;
        }
    }

    // Retrieve score history by submission ID
    @GetMapping("/submission/{submissionId}")
    public List<ScoreHistory> getScoreHistoryBySubmissionId(
            @PathVariable Integer submissionId) {
        access.require(access.canReadSubmission(submissionId));

        return scoreHistoryService
                .getScoreHistoryBySubmissionId(submissionId);
    }

    // Retrieve score history by challenge ID
    @GetMapping("/challenge/{challengeId}")
    public List<ScoreHistory> getScoreHistoryByChallengeId(
            @PathVariable Integer challengeId) {

        return scoreHistoryService
                .getScoreHistoryByChallengeId(challengeId).stream()
                .filter(score -> access.canReadSubmission(score.getSubmission_id())).toList();
    }

    // Retrieve the latest finalized score
    @GetMapping("/latest/{submissionId}")
    public ResponseEntity<?> getLatestScore(
            @PathVariable Integer submissionId) {
        access.require(access.canReadSubmission(submissionId));

        try {
            return ResponseEntity.ok(
                    scoreHistoryService
                            .getLatestScore(submissionId));

        } catch (RuntimeException e) {
            if ("No finalized score found.".equals(e.getMessage())) {
                return ResponseEntity.notFound().build();
            }
            throw e;
        }
    }
}