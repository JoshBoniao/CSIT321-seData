package com.csit321g3.controller;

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
    private final RubricCriterionService rubricCriterionService;

    public RubricCriterionController(RubricCriterionService rubricCriterionService) {
        this.rubricCriterionService = rubricCriterionService;
    }

    @PostMapping("/post")
    public RubricCriterion postRubricCriterion(@RequestBody RubricCriterion rubricCriterion) {
        return rubricCriterionService.postRubricCriterion(rubricCriterion);
    }

    @GetMapping("/get")
    public List<RubricCriterion> getAllRubricCriteria() {
        return rubricCriterionService.getAllRubricCriteria();
    }

    @PutMapping("/put/{id}")
    public RubricCriterion putRubricCriterionById(@PathVariable Integer id, @RequestBody RubricCriterion newRubricCriterion) {
        return rubricCriterionService.putRubricCriterionById(id, newRubricCriterion);
    }

    @DeleteMapping("/delete/{id}")
    public String deleteRubricCriterionById(@PathVariable Integer id) {
        return rubricCriterionService.deleteRubricCriterionById(id);
    }
}
