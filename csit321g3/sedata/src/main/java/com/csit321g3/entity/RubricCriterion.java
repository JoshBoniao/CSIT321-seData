package com.csit321g3.entity;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.GenerationType;

@Entity
@Table(name="rubric_criterion")
public class RubricCriterion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private Integer rubric_id;
    private String criterion;
    private Integer max_points;

    public RubricCriterion(){}
    public RubricCriterion(Integer rubric_id, String criterion, Integer max_points){
        this.rubric_id = rubric_id;
        this.criterion = criterion;
        this.max_points = max_points;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getRubric_id() {
        return rubric_id;
    }

    public void setRubric_id(Integer rubric_id) {
        this.rubric_id = rubric_id;
    }

    public String getCriterion() {
        return criterion;
    }

    public void setCriterion(String criterion) {
        this.criterion = criterion;
    }

    public Integer getMax_points() {
        return max_points;
    }

    public void setMax_points(Integer max_points) {
        this.max_points = max_points;
    }

}
