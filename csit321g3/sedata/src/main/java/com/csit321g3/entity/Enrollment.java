
package com.csit321g3.entity;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.GenerationType;
import java.time.LocalDateTime;

@Entity
@Table(name = "enrollment", uniqueConstraints = @jakarta.persistence.UniqueConstraint(
        name = "uq_enroll", columnNames = {"classroom_id", "student_id"}))
public class Enrollment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private Long classroom_id;
    private Integer student_id;
    private Boolean consent_given;
    private LocalDateTime joined_at;

    public Enrollment(){}
    public Enrollment(Long classroom_id, Integer student_id, Boolean consent_given, LocalDateTime joined_at){
        this.classroom_id = classroom_id;
        this.student_id = student_id;
        this.consent_given = consent_given;
        this.joined_at = joined_at;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Long getClassroom_id() {
        return classroom_id;
    }

    public void setClassroom_id(Long classroom_id) {
        this.classroom_id = classroom_id;
    }

    public Integer getStudent_id() {
        return student_id;
    }

    public void setStudent_id(Integer student_id) {
        this.student_id = student_id;
    }

    public Boolean getConsent_given() {
        return consent_given;
    }

    public void setConsent_given(Boolean consent_given) {
        this.consent_given = consent_given;
    }

    public LocalDateTime getJoined_at() {
        return joined_at;
    }

    public void setJoined_at(LocalDateTime joined_at) {
        this.joined_at = joined_at;
    }

}
