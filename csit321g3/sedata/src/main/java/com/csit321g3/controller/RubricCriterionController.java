package com.csit321g3.controller;

import com.csit321g3.security.ClassroomAccess;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import com.csit321g3.entity.RubricCriterion;
import com.csit321g3.service.RubricCriterionService;
import java.util.List;

@RestController
@RequestMapping("/api/rubric-criterion")
public class RubricCriterionController {
    @Autowired
    private ClassroomAccess access;

    private final RubricCriterionService rubricCriterionService;

    public RubricCriterionController(RubricCriterionService rubricCriterionService) {
        this.rubricCriterionService = rubricCriterionService;
    }

    @PostMapping("/post")
    public RubricCriterion postRubricCriterion(@RequestBody RubricCriterion rubricCriterion) {
        access.requireTeacher();
        access.require(access.canReadRubric(rubricCriterion.getRubric_id()));
        rubricCriterion.setId(null);
        return rubricCriterionService.postRubricCriterion(rubricCriterion);
    }

    @GetMapping("/get")
    public List<RubricCriterion> getAllRubricCriteria() {
        return rubricCriterionService.getAllRubricCriteria().stream()
                .filter(criterion -> access.canReadRubric(criterion.getRubric_id())).toList();
    }

    @PutMapping("/put/{id}")
    public RubricCriterion putRubricCriterionById(@PathVariable Integer id, @RequestBody RubricCriterion newRubricCriterion) {
        requireCriterionOwner(id);
        access.require(access.canReadRubric(newRubricCriterion.getRubric_id()));
        return rubricCriterionService.putRubricCriterionById(id, newRubricCriterion);
    }

    @DeleteMapping("/delete/{id}")
    public String deleteRubricCriterionById(@PathVariable Integer id) {
        requireCriterionOwner(id);
        return rubricCriterionService.deleteRubricCriterionById(id);
    }
    private void requireCriterionOwner(Integer id) {
        access.requireTeacher();
        access.require(access.canReadRubric(rubricCriterionService.getCriterion(id).getRubric_id()));
    }
}
