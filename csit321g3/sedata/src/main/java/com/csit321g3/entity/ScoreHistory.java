package com.csit321g3.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "score_history")
public class ScoreHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private Integer submission_id;

    private Integer challenge_id;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal final_score;

    @Column(nullable = false)
    private String scored_by;

    private LocalDateTime finalized_at;

    public ScoreHistory() {
    }

    // Getters and Setters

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

    public Integer getChallenge_id() {
        return challenge_id;
    }

    public void setChallenge_id(Integer challenge_id) {
        this.challenge_id = challenge_id;
    }

    public BigDecimal getFinal_score() {
        return final_score;
    }

    public void setFinal_score(BigDecimal final_score) {
        this.final_score = final_score;
    }

    public String getScored_by() {
        return scored_by;
    }

    public void setScored_by(String scored_by) {
        this.scored_by = scored_by;
    }

    public LocalDateTime getFinalized_at() {
        return finalized_at;
    }

    public void setFinalized_at(LocalDateTime finalized_at) {
        this.finalized_at = finalized_at;
    }
}