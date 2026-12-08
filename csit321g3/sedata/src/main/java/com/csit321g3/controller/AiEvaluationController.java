package com.csit321g3.controller;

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
    private AiEvaluationService aiEvaluationService;

    // Create or update an AI evaluation
    @PostMapping("/post")
    public ResponseEntity<?> evaluate(
            @RequestBody AiEvaluation evaluation) {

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
        return aiEvaluationService.getAllEvaluations();
    }

    // Retrieve evaluation by ID
    @GetMapping("/get/{id}")
    public ResponseEntity<?> getEvaluationById(
            @PathVariable Integer id) {

        try {
            return ResponseEntity.ok(
                    aiEvaluationService.getEvaluationById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Retrieve evaluation by submission ID
    @GetMapping("/submission/{submissionId}")
    public ResponseEntity<?> getEvaluationBySubmissionId(
            @PathVariable Integer submissionId) {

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
            aiEvaluationService.deleteEvaluation(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}