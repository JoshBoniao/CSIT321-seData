package com.csit321g3.service;

import com.csit321g3.entity.Assignment;
import com.csit321g3.repository.AssignmentRepository;
import com.csit321g3.repository.SubmissionRepository;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AssignmentService {

    @Autowired
    AssignmentRepository assrepo;

    @Autowired
    private SubmissionRepository submissions;

    private static final int DEFAULT_RETENTION_DAYS = 30;
    private static final int MIN_RETENTION_DAYS = 1;
    private static final int MAX_RETENTION_DAYS = 365;

    public AssignmentService() {
    }

    // C - Create
    public Assignment postAssignment(Assignment assignment) {

        Integer retentionDays = assignment.getRetentionDays();

        if (retentionDays == null) {
            retentionDays = DEFAULT_RETENTION_DAYS;
        }

        validateRetentionDays(retentionDays);

        assignment.setRetentionDays(retentionDays);

        return assrepo.save(assignment);
    }

    // R - Read
    public List<Assignment> getAllAssignments() {
        return assrepo.findAll();
    }

    public Assignment getAssignmentById(Long id) {

        return assrepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Assignment " + id + " does not exist!"));
    }

    // U - Update
    public Assignment putAssignment(
            Long id,
            Assignment newAssignmentDetails) {

        Assignment assignment = assrepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException(
                        "Assignment " + id + " does not exist!"));

        // Preserve the existing retention policy when omitted
        Integer retentionDays = newAssignmentDetails.getRetentionDays();

        if (retentionDays != null) {

            validateRetentionDays(retentionDays);

            assignment.setRetentionDays(retentionDays);
        }

        assignment.setClassroomId(
                newAssignmentDetails.getClassroomId());

        assignment.setTitle(
                newAssignmentDetails.getTitle());

        assignment.setInstructions(
                newAssignmentDetails.getInstructions());

        assignment.setDueDate(
                newAssignmentDetails.getDueDate());

        return assrepo.save(assignment);
    }

    // D - Delete
    public String deleteAssignment(Long id) {

        if (assrepo.existsById(id)) {

            if (submissions.hasSubmissionsForAssignment(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "This assignment has submissions.");
            }
            try {
                assrepo.deleteById(id);
            } catch (DataIntegrityViolationException e) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "This assignment has related records.", e);
            }

            return "Assignment " + id
                    + " is successfully deleted!";
        }

        return "Assignment " + id + " does not exist!";
    }

    // Validate assignment retention policy
    private void validateRetentionDays(Integer retentionDays) {

        if (retentionDays == null ||
                retentionDays < MIN_RETENTION_DAYS ||
                retentionDays > MAX_RETENTION_DAYS) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Retention period must be between 1 and 365 days.");
        }
    }
}