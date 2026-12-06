package com.csit321g3.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "submission")
public class Submission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private Integer assignment_id;

    @Column(nullable = false)
    private Integer student_id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    private LocalDateTime submitted_at;

    private LocalDateTime delete_after;

    public Submission() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getAssignment_id() {
        return assignment_id;
    }

    public void setAssignment_id(Integer assignment_id) {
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

    public LocalDateTime getDelete_after() {
        return delete_after;
    }

    public void setDelete_after(LocalDateTime delete_after) {
        this.delete_after = delete_after;
    }

    public boolean isExpired() {
        return delete_after != null
                && !LocalDateTime.now().isBefore(delete_after);
    }
}