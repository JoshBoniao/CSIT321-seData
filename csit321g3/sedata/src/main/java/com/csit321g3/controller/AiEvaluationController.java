package com.csit321g3.controller;

import com.csit321g3.security.ClassroomAccess;
import com.csit321g3.entity.AiEvaluation;
import com.csit321g3.service.AiEvaluationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/evaluations")
public class AiEvaluationController {
    @Autowired
    private ClassroomAccess access;

    @Autowired
    private AiEvaluationService aiEvaluationService;

    // Create or update an AI evaluation
    @PostMapping("/post")
    public ResponseEntity<?> evaluate(
            @RequestBody AiEvaluation evaluation) {
        access.requireGradingAccess(evaluation.getSubmission_id());

        try {
            return ResponseEntity.ok(
                    aiEvaluationService.evaluate(evaluation));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Generate an AI evaluation for a submission using Gemini
    @PostMapping("/generate/{submissionId}")
    public ResponseEntity<?> generateWithAi(
            @PathVariable Integer submissionId) {
        access.requireGradingAccess(submissionId);

        try {
            return ResponseEntity.ok(
                    aiEvaluationService.generateWithAi(submissionId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.internalServerError().body(e.getMessage());
        }
    }

    // Retrieve all evaluations
    @GetMapping("/get")
    public List<AiEvaluation> getAllEvaluations() {
        return aiEvaluationService.getAllEvaluations().stream()
                .filter(evaluation -> access.canReadSubmission(evaluation.getSubmission_id())).toList();
    }

    // Retrieve evaluation by ID
    @GetMapping("/get/{id}")
    public ResponseEntity<?> getEvaluationById(
            @PathVariable Integer id) {

        try {
            AiEvaluation evaluation = aiEvaluationService.getEvaluationById(id);
            access.require(access.canReadSubmission(evaluation.getSubmission_id()));
            return ResponseEntity.ok(evaluation);
        } catch (org.springframework.web.server.ResponseStatusException e) {
            throw e;
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Retrieve evaluation by submission ID
    @GetMapping("/submission/{submissionId}")
    public ResponseEntity<?> getEvaluationBySubmissionId(
            @PathVariable Integer submissionId) {
        access.require(access.canReadSubmission(submissionId));

        try {
            return ResponseEntity.ok(
                    aiEvaluationService
                            .getEvaluationBySubmissionId(submissionId));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Delete an evaluation
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteEvaluation(
            @PathVariable Integer id) {

        try {
            access.requireGradingAccess(aiEvaluationService.getEvaluationById(id).getSubmission_id());
            aiEvaluationService.deleteEvaluation(id);
            return ResponseEntity.noContent().build();
        } catch (org.springframework.web.server.ResponseStatusException e) {
            throw e;
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}