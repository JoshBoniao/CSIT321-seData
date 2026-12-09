package com.csit321g3.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "submission", indexes = @Index(name = "idx_submission_delete_after", columnList = "delete_after"))
public class Submission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private Long assignment_id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignment_id", insertable = false, updatable = false,
            foreignKey = @ForeignKey(name = "fk_submission_assignment"))
    private Assignment assignment;

    @Column(nullable = false)
    private Integer student_id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    private LocalDateTime submitted_at;

    @Column(name = "consent_at")
    private LocalDateTime consent_at;

    private LocalDateTime delete_after;

    @Column(length = 255)
    private String attachment_name;

    @JsonIgnore
    @Column(length = 255)
    private String attachment_path;

    @Column(length = 150)
    private String attachment_type;

    private Long attachment_size;

    public Submission() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Long getAssignment_id() {
        return assignment_id;
    }

    public void setAssignment_id(Long assignment_id) {
        this.assignment_id = assignment_id;
    }

    public Integer getStudent_id() {
        return student_id;
    }

    public void setStudent_id(Integer student_id) {
        this.student_id = student_id;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public LocalDateTime getSubmitted_at() {
        return submitted_at;
    }

    public void setSubmitted_at(LocalDateTime submitted_at) {
        this.submitted_at = submitted_at;
    }

    public LocalDateTime getConsent_at() {
        return consent_at;
    }

    public void setConsent_at(LocalDateTime consent_at) {
        this.consent_at = consent_at;
    }

    public LocalDateTime getDelete_after() {
        return delete_after;
    }

    public void setDelete_after(LocalDateTime delete_after) {
        this.delete_after = delete_after;
    }

    public String getAttachment_name() {
        return attachment_name;
    }

    public void setAttachment_name(String attachment_name) {
        this.attachment_name = attachment_name;
    }

    public String getAttachment_path() {
        return attachment_path;
    }

    public void setAttachment_path(String attachment_path) {
        this.attachment_path = attachment_path;
    }

    public String getAttachment_type() {
        return attachment_type;
    }

    public void setAttachment_type(String attachment_type) {
        this.attachment_type = attachment_type;
    }

    public Long getAttachment_size() {
        return attachment_size;
    }

    public void setAttachment_size(Long attachment_size) {
        this.attachment_size = attachment_size;
    }

    public boolean isExpired() {
        return delete_after != null
                && !LocalDateTime.now().isBefore(delete_after);
    }
}