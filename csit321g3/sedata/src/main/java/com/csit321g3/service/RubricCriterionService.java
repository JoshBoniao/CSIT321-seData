package com.csit321g3.service;

import com.csit321g3.entity.RubricCriterion;
import com.csit321g3.repository.RubricCriterionRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RubricCriterionService {
    private final RubricCriterionRepository rubricCriterionRepository;

    public RubricCriterionService(RubricCriterionRepository rubricCriterionRepository) {
        this.rubricCriterionRepository = rubricCriterionRepository;
    }

    public RubricCriterion postRubricCriterion(RubricCriterion rubricCriterion) {
        return rubricCriterionRepository.save(rubricCriterion);
    }

    public List<RubricCriterion> getAllRubricCriteria() {
        return rubricCriterionRepository.findAll();
    }

    public RubricCriterion getCriterion(Integer id) {
        return rubricCriterionRepository.findById(id)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND));
    }

    public RubricCriterion putRubricCriterionById(Integer id, RubricCriterion newRubricCriterion) {
        RubricCriterion rubricCriterion = getCriterion(id);
        rubricCriterion.setRubric_id(newRubricCriterion.getRubric_id());
        rubricCriterion.setCriterion(newRubricCriterion.getCriterion());
        rubricCriterion.setMax_points(newRubricCriterion.getMax_points());
        return rubricCriterionRepository.save(rubricCriterion);
    }

    public String deleteRubricCriterionById(Integer id) {
        if (rubricCriterionRepository.existsById(id)) {
            rubricCriterionRepository.deleteById(id);
            return "RubricCriterion with ID " + id + " has been deleted.";
        }
        return "RubricCriterion with ID " + id + " not found.";
    }
}
