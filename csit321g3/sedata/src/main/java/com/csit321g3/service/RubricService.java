package com.csit321g3.service;

import com.csit321g3.entity.Rubric;
import com.csit321g3.repository.RubricRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class RubricService {
    private final RubricRepository rubricRepository;

    public RubricService(RubricRepository rubricRepository) {
        this.rubricRepository = rubricRepository;
    }

    public Rubric postRubric(Rubric rubric) {
        return rubricRepository.save(rubric);
    }

    public List<Rubric> getAllRubrics() {
        return rubricRepository.findAll();
    }

    public Rubric putRubricById(Integer id, Rubric newRubric) {
        Rubric rubric = rubricRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Rubric with ID " + id + " not found."));
        rubric.setAssignment_id(newRubric.getAssignment_id());
        rubric.setTitle(newRubric.getTitle());
        rubric.setOwnerId(newRubric.getOwnerId());
        return rubricRepository.save(rubric);
    }

    public String deleteRubricById(Integer id) {
        if (rubricRepository.existsById(id)) {
            rubricRepository.deleteById(id);
            return "Rubric with ID " + id + " has been deleted.";
        }
        return "Rubric with ID " + id + " not found.";
    }
}
