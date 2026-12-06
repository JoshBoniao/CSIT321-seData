package com.csit321g3.service;

import com.csit321g3.entity.Submission;
import com.csit321g3.repository.SubmissionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SubmissionService {

    @Autowired
    private SubmissionRepository submissionRepository;

    // Create a submission
    public Submission submit(Submission submission) {

        if (submission.getContent() == null ||
                submission.getContent().isBlank()) {
            throw new IllegalArgumentException(
                    "Submission content cannot be empty.");
        }

        if (submission.getAssignment_id() == null ||
                submission.getStudent_id() == null) {
            throw new IllegalArgumentException(
                    "Assignment ID and Student ID are required.");
        }

        submission.setId(null);
        submission.setSubmitted_at(LocalDateTime.now());

        return submissionRepository.save(submission);
    }

    // Retrieve all submissions
    public List<Submission> getAllSubmissions() {
        return submissionRepository.findAll();
    }

    // Retrieve a specific submission
    public Submission getSubmissionById(Integer id) {
        return submissionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Submission not found."));
    }

    // Delete a submission
    public void deleteSubmission(Integer id) {
        Submission submission = getSubmissionById(id);
        submissionRepository.delete(submission);
    }
}