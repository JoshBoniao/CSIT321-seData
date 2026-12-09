package com.csit321g3.service;

import com.csit321g3.entity.AiEvaluation;
import com.csit321g3.entity.Assignment;
import com.csit321g3.entity.Rubric;
import com.csit321g3.entity.RubricCriterion;
import com.csit321g3.entity.Submission;
import com.csit321g3.repository.AiEvaluationRepository;
import com.csit321g3.repository.AssignmentRepository;
import com.csit321g3.repository.RubricCriterionRepository;
import com.csit321g3.repository.RubricRepository;
import com.csit321g3.repository.SubmissionRepository;
import com.csit321g3.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class AiEvaluationService {

    @Autowired
    private AiEvaluationRepository aiEvaluationRepository;

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private UserRepository users;

    @Autowired
    private AssignmentRepository assignmentRepository;

    @Autowired
    private RubricRepository rubricRepository;

    @Autowired
    private RubricCriterionRepository rubricCriterionRepository;

    @Autowired
    private AttachmentStorageService attachmentStorageService;

    @Autowired
    private AttachmentTextExtractor attachmentTextExtractor;

    @Autowired
    private org.springframework.transaction.support.TransactionTemplate transactions;

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Value("${gemini.model:gemini-2.5-flash}")
    private String geminiModel;

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Remove known identifiers before sending assignment work to Gemini.
    public AiEvaluation generateWithAi(Integer submissionId) {
        if (submissionId == null) {
            throw new IllegalArgumentException("Submission ID is required.");
        }
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            throw new IllegalStateException(
                    "Gemini API key is not configured. Set the GEMINI_API_KEY environment variable.");
        }

        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new IllegalArgumentException("Submission does not exist."));

        Assignment assignment = assignmentRepository
                .findById(submission.getAssignment_id().longValue())
                .orElseThrow(() -> new IllegalArgumentException("Associated assignment does not exist."));

        Rubric rubric = rubricRepository.findByAssignmentId(assignment.getId()).orElse(null);
        List<RubricCriterion> criteria = (rubric != null)
                ? rubricCriterionRepository.findByRubricId(rubric.getId())
                : List.of();

        int maxPoints = criteria.stream()
                .mapToInt(c -> c.getMax_points() != null ? c.getMax_points() : 0)
                .sum();
        if (maxPoints <= 0) {
            maxPoints = 100;
        }

        if (submission.getStudent_id() == null) {
            throw new IllegalArgumentException("The submitter could not be verified. Grade this submission manually.");
        }
        var student = users.findById(submission.getStudent_id())
                .orElseThrow(() -> new IllegalArgumentException(
                        "The submitter could not be verified. Grade this submission manually."));
        if (student.getUsername() == null || student.getUsername().isBlank()
                || student.getEmail() == null || student.getEmail().isBlank()) {
            throw new IllegalArgumentException(
                    "The submitter's identifiers could not be checked. Grade this submission manually.");
        }
        String submissionText = GradingRedaction.redact(buildSubmissionText(submission), student);
        if (!GradingRedaction.hasReadableWork(submissionText)) {
            throw new IllegalArgumentException("No readable work remains after removing identifiers. Grade it manually.");
        }
        String prompt = GradingRedaction.redact(
                buildEvaluationPrompt(assignment, rubric, criteria, maxPoints, submissionText), student);

        String responseBody;
        try {
            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(Map.of(
                            "parts", List.of(Map.of("text", prompt)))),
                    "generationConfig", Map.of(
                            "responseMimeType", "application/json",
                            "temperature", 0.2));

            String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + geminiModel + ":generateContent";

            responseBody = restClient.post()
                    .uri(url)
                    .header("x-goog-api-key", geminiApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);
        } catch (RestClientResponseException ex) {
            throw new IllegalStateException(
                    "Gemini API error (" + ex.getStatusCode().value() + ").",
                    ex);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to reach Gemini API: " + ex.getMessage(), ex);
        }

        JsonNode root = objectMapper.readTree(responseBody);
        String rawJsonText = root.path("candidates").path(0)
                .path("content").path("parts").path(0)
                .path("text").asString("");

        if (rawJsonText.isBlank()) {
            throw new IllegalStateException("Gemini returned an empty evaluation response.");
        }

        JsonNode result = objectMapper.readTree(rawJsonText);
        double rawScore = result.path("ai_score").asDouble(0.0);
        double clampedScore = Math.max(0.0, Math.min(maxPoints, rawScore));
        BigDecimal score = BigDecimal.valueOf(clampedScore).setScale(2, RoundingMode.HALF_UP);
        String feedback = result.path("feedback").asString("No feedback generated.").trim();

        AiEvaluation evaluation = new AiEvaluation();
        evaluation.setSubmission_id(submissionId);
        evaluation.setAi_score(score);
        evaluation.setFeedback(feedback);
        return evaluate(evaluation);
    }

    private String buildSubmissionText(Submission submission) {
        StringBuilder sb = new StringBuilder();
        if (submission.getContent() != null && !submission.getContent().isBlank()) {
            sb.append(submission.getContent().trim());
        }
        if (submission.getAttachment_path() != null) {
            try {
                Path file = attachmentStorageService.getFile(submission.getAttachment_path());
                if (sb.length() > 0) {
                    sb.append("\n\n");
                }
                sb.append(attachmentTextExtractor.read(file));
            } catch (IOException | IllegalArgumentException e) {
                throw new IllegalArgumentException(
                        "The attachment could not be read completely. Grade this submission manually.", e);
            }
        } else if (submission.getAttachment_name() != null && !submission.getAttachment_name().isBlank()) {
            throw new IllegalArgumentException("The attachment is missing. Grade this submission manually.");
        }
        if (sb.length() == 0) {
            throw new IllegalArgumentException("The submission has no readable content to evaluate.");
        }
        return sb.toString();
    }

    private String buildEvaluationPrompt(
            Assignment assignment,
            Rubric rubric,
            List<RubricCriterion> criteria,
            int maxPoints,
            String submissionText) {

        StringBuilder sb = new StringBuilder();
        sb.append("You are an academic grading assistant evaluating a student submission.\n");
        sb.append("Return ONLY valid JSON with two keys: \"ai_score\" (number from 0 to ")
                .append(maxPoints)
                .append(") and \"feedback\" (concise constructive feedback explaining strengths, gaps, and rubric breakdown).\n\n");
        sb.append("Assignment Title: ").append(assignment.getTitle() != null ? assignment.getTitle() : "Untitled").append("\n");
        sb.append("Instructions: ").append(assignment.getInstructions() != null ? assignment.getInstructions() : "None").append("\n\n");

        if (rubric != null && !criteria.isEmpty()) {
            sb.append("Rubric (").append(rubric.getTitle()).append(", total ").append(maxPoints).append(" pts):\n");
            for (RubricCriterion c : criteria) {
                sb.append("- ").append(c.getCriterion()).append(" (max ").append(c.getMax_points()).append(" pts)\n");
            }
        } else {
            sb.append("No rubric provided. Score out of ").append(maxPoints).append(" points.\n");
        }

        sb.append("\nStudent Submission:\n").append(submissionText);
        return sb.toString();
    }

    // Save or update an AI evaluation
    public AiEvaluation evaluate(AiEvaluation evaluation) {
        return transactions.execute(status -> saveEvaluation(evaluation));
    }

    private AiEvaluation saveEvaluation(AiEvaluation evaluation) {

        if (evaluation.getSubmission_id() == null) {
            throw new IllegalArgumentException(
                    "Submission ID is required.");
        }

        if (submissionRepository.findByIdForUpdate(evaluation.getSubmission_id()).isEmpty()) {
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