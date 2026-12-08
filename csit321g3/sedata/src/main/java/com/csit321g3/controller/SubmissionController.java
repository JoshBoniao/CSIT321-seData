package com.csit321g3.controller;

import com.csit321g3.entity.Submission;
import com.csit321g3.service.SubmissionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/submissions")
public class SubmissionController {

    @Autowired
    private SubmissionService submissionService;

    // Create text-only submission with consent
    @PostMapping("/post")
    public ResponseEntity<?> submit(
            @RequestBody Submission submission,
            @RequestParam(value = "consent_given", defaultValue = "false") boolean consentGiven) {

        try {
            return ResponseEntity.status(201)
                    .body(submissionService.submit(
                            submission,
                            consentGiven));

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Create submission with consent and optional file attachment
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadSubmission(
            @RequestParam("assignment_id") Integer assignmentId,
            @RequestParam("student_id") Integer studentId,
            @RequestParam(value = "content", required = false) String content,
            @RequestParam(value = "attachment", required = false) MultipartFile attachment,
            @RequestParam(value = "consent_given", defaultValue = "false") boolean consentGiven) {

        try {
            Submission submission = new Submission();

            submission.setAssignment_id(assignmentId);
            submission.setStudent_id(studentId);
            submission.setContent(content);

            Submission savedSubmission = submissionService.submit(
                    submission,
                    attachment,
                    consentGiven);

            return ResponseEntity.status(201)
                    .body(savedSubmission);

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (IllegalStateException e) {

            return ResponseEntity.internalServerError()
                    .body("Unable to save submission.");
        }
    }

    // Retrieve all submissions
    @GetMapping("/get")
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

    // Delete submission and associated attachment
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteSubmission(
            @PathVariable Integer id) {

        try {

            submissionService.deleteSubmission(id);

            return ResponseEntity.noContent().build();

        } catch (IllegalStateException e) {

            return ResponseEntity.internalServerError()
                    .body(e.getMessage());

        } catch (RuntimeException e) {

            return ResponseEntity.notFound().build();
        }
    }
}