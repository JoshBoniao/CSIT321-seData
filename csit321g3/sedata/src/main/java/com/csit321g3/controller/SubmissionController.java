package com.csit321g3.controller;

import com.csit321g3.entity.Submission;
import com.csit321g3.service.SubmissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@Profile("submission-dev")
public class SubmissionController {

    @Autowired
    private SubmissionService submissionService;

    // Create submission
    @PostMapping("/post")
    public ResponseEntity<?> submit(
            @RequestBody Submission submission) {

        try {
            return ResponseEntity.status(201)
                    .body(submissionService.submit(submission));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Retrieve all submissions
    @GetMapping("/getAll")
    public List<Submission> getAllSubmissions() {
        return submissionService.getAllSubmissions();
    }

    // Retrieve submission by ID
    @GetMapping("/get/{id}")
    public ResponseEntity<?> getSubmissionById(
            @PathVariable Integer id) {

        try {
            return ResponseEntity.ok(
                    submissionService.getSubmissionById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Delete submission
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteSubmission(
            @PathVariable Integer id) {

        try {
            submissionService.deleteSubmission(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}