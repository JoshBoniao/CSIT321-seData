package com.csit321g3.service;

import com.csit321g3.entity.AiEvaluation;
import com.csit321g3.repository.AiEvaluationRepository;
import com.csit321g3.repository.SubmissionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AiEvaluationService {

    @Autowired
    private AiEvaluationRepository aiEvaluationRepository;

    @Autowired
    private SubmissionRepository submissionRepository;

    // Save or update an AI evaluation
    public AiEvaluation evaluate(AiEvaluation evaluation) {

        if (evaluation.getSubmission_id() == null) {
            throw new IllegalArgumentException(
                    "Submission ID is required.");
        }

        if (!submissionRepository.existsById(
                evaluation.getSubmission_id())) {
            throw new IllegalArgumentException(
                    "Submission does not exist.");
        }

        if (evaluation.getAi_score() == null ||
                evaluation.getAi_score()
                        .compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "AI score must be non-negative.");
        }

        // Check if the submission already has an evaluation
        AiEvaluation existing = aiEvaluationRepository
                .findBySubmissionId(
                        evaluation.getSubmission_id())
                .orElse(new AiEvaluation());

        existing.setSubmission_id(
                evaluation.getSubmission_id());

        existing.setAi_score(evaluation.getAi_score());
        existing.setFeedback(evaluation.getFeedback());
        existing.setEvaluated_at(LocalDateTime.now());

        return aiEvaluationRepository.save(existing);
    }

    // Retrieve all AI evaluations
    public List<AiEvaluation> getAllEvaluations() {
        return aiEvaluationRepository.findAll();
    }

    // Retrieve evaluation by ID
    public AiEvaluation getEvaluationById(Integer id) {
        return aiEvaluationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "AI evaluation not found."));
    }

    // Retrieve evaluation by submission ID
    public AiEvaluation getEvaluationBySubmissionId(
            Integer submissionId) {

        return aiEvaluationRepository
                .findBySubmissionId(submissionId)
                .orElseThrow(() -> new RuntimeException(
                        "AI evaluation not found."));
    }

    // Delete an AI evaluation
    public void deleteEvaluation(Integer id) {
        AiEvaluation evaluation = getEvaluationById(id);
        aiEvaluationRepository.delete(evaluation);
    }
}