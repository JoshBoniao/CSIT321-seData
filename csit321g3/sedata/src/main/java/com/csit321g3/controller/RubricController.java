package com.csit321g3.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import com.csit321g3.entity.Rubric;
import com.csit321g3.service.RubricService;
import java.util.List;

@RestController
@RequestMapping("/api/rubric")
public class RubricController {
    private final RubricService rubricService;

    public RubricController(RubricService rubricService) {
        this.rubricService = rubricService;
    }

    @PostMapping("/post")
    public Rubric postRubric(@RequestBody Rubric rubric) {
        return rubricService.postRubric(rubric);
    }

    @GetMapping("/get")
    public List<Rubric> getAllRubrics() {
        return rubricService.getAllRubrics();
    }

    @PutMapping("/put/{id}")
    public Rubric putRubricById(@PathVariable Integer id, @RequestBody Rubric newRubric) {
        return rubricService.putRubricById(id, newRubric);
    }

    @DeleteMapping("/delete/{id}")
    public String deleteRubricById(@PathVariable Integer id) {
        return rubricService.deleteRubricById(id);
    }
}
