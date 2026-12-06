package com.csit321g3.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_evaluation")
public class AiEvaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true)
    private Integer submission_id;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal ai_score;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    private LocalDateTime evaluated_at;

    public AiEvaluation() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getSubmission_id() {
        return submission_id;
    }

    public void setSubmission_id(Integer submission_id) {
        this.submission_id = submission_id;
    }

    public BigDecimal getAi_score() {
        return ai_score;
    }

    public void setAi_score(BigDecimal ai_score) {
        this.ai_score = ai_score;
    }

    public String getFeedback() {
        return feedback;
    }

    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }

    public LocalDateTime getEvaluated_at() {
        return evaluated_at;
    }

    public void setEvaluated_at(LocalDateTime evaluated_at) {
        this.evaluated_at = evaluated_at;
    }
}