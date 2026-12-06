package com.csit321g3.service;
import com.csit321g3.entity.Assignment;
import com.csit321g3.repository.AssignmentRepository;
import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
@Service
public class AssignmentService {
    @Autowired
    AssignmentRepository assrepo;

    public AssignmentService() {
    }

    // C - Create
    public Assignment postAssignment(Assignment assignment) {
        return assrepo.save(assignment);
    }

    // R - Read
    public List<Assignment> getAllAssignments() {
        return assrepo.findAll();
    }

    public Assignment getAssignmentById(Long id) {
        return assrepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment " + id + " does not exist!"));
    }

    // U - Update
    public Assignment putAssignment(Long id, Assignment newAssignmentDetails) {
        Assignment assignment = assrepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment " + id + " does not exist!"));
        assignment.setClassroomId(newAssignmentDetails.getClassroomId());
        assignment.setTitle(newAssignmentDetails.getTitle());
        assignment.setInstructions(newAssignmentDetails.getInstructions());
        assignment.setDueDate(newAssignmentDetails.getDueDate());
        return assrepo.save(assignment);
    }

    // D - Delete
    public String deleteAssignment(Long id) {
        if (assrepo.existsById(id)) {
            assrepo.deleteById(id);
            return "Assignment " + id + " is successfully deleted!";
        }
        return "Assignment " + id + " does not exist!";
    }
}
