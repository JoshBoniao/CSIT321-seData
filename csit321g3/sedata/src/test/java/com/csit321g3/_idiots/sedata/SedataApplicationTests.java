package com.csit321g3._idiots.sedata;

import com.csit321g3.entity.Assignment;
import com.csit321g3.entity.Classroom;
import com.csit321g3.entity.Enrollment;
import com.csit321g3.entity.Submission;
import com.csit321g3.repository.AssignmentRepository;
import com.csit321g3.repository.ClassroomRepository;
import com.csit321g3.repository.EnrollmentRepository;
import com.csit321g3.repository.SubmissionRepository;
import com.csit321g3.service.AssignmentService;
import com.csit321g3.service.ClassroomService;
import com.csit321g3.service.SubmissionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:sedata;MODE=MySQL;NON_KEYWORDS=ROLE,USER",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.sql.init.mode=never"
})
class SedataApplicationTests {
    @Autowired ClassroomRepository classrooms;
    @Autowired AssignmentRepository assignments;
    @Autowired EnrollmentRepository enrollments;
    @Autowired SubmissionRepository submissions;
    @Autowired AssignmentService assignmentService;
    @Autowired ClassroomService classroomService;
    @Autowired SubmissionService submissionService;

    @Test
    void rejectsLateAndUnenrolledSubmissionsAndBlocksOrphaningDeletes() {
        Classroom room = classrooms.save(new Classroom(null, 1, "Test classroom", "AABB22", null));
        Assignment assignment = new Assignment(null, room.getId(), "Review", "", Instant.now().minusSeconds(60));
        assignment.setRetentionDays(30);
        Long assignmentId = assignments.saveAndFlush(assignment).getId();

        var submission = new Submission();
        submission.setAssignment_id(assignmentId);
        submission.setStudent_id(2);
        submission.setContent("Test work");

        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ResponseStatusException.class,
                () -> submissionService.submit(submission, true)).getStatusCode());
        enrollments.saveAndFlush(new Enrollment(room.getId(), 2, true, LocalDateTime.now()));
        assertEquals(HttpStatus.CONFLICT, assertThrows(ResponseStatusException.class,
                () -> submissionService.submit(submission, true)).getStatusCode());
        assertFalse(submissions.hasSubmissionsForAssignment(assignmentId));

        assignment.setDueDate(Instant.now().plusSeconds(60));
        assignments.saveAndFlush(assignment);
        Integer submissionId = submissionService.submit(submission, true).getId();

        assertEquals(HttpStatus.CONFLICT, assertThrows(ResponseStatusException.class,
                () -> assignmentService.deleteAssignment(assignmentId)).getStatusCode());
        assertEquals(HttpStatus.CONFLICT, assertThrows(ResponseStatusException.class,
                () -> classroomService.deleteClassroom(room.getId())).getStatusCode());
        assertThrows(DataIntegrityViolationException.class, () -> assignments.deleteById(assignmentId));
        assertThrows(DataIntegrityViolationException.class, () -> classrooms.deleteById(room.getId()));
        assertTrue(submissions.existsById(submissionId));

        submissions.deleteById(submissionId);
        classroomService.deleteClassroom(room.getId());
        assertFalse(assignments.existsById(assignmentId));
    }
}
