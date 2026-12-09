package com.csit321g3.security;

import com.csit321g3.entity.*;
import com.csit321g3.repository.*;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Objects;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.RequestScope;
import org.springframework.web.server.ResponseStatusException;

@Component
@RequestScope
public class ClassroomAccess {
    private final HttpServletRequest request;
    private final ClassroomRepository classrooms;
    private final EnrollmentRepository enrollments;
    private final AssignmentRepository assignments;
    private final SubmissionRepository submissions;
    private final RubricRepository rubrics;
    private Set<Long> classroomIds;

    public ClassroomAccess(HttpServletRequest request, ClassroomRepository classrooms,
            EnrollmentRepository enrollments, AssignmentRepository assignments,
            SubmissionRepository submissions, RubricRepository rubrics) {
        this.request = request;
        this.classrooms = classrooms;
        this.enrollments = enrollments;
        this.assignments = assignments;
        this.submissions = submissions;
        this.rubrics = rubrics;
    }

    public User user() {
        if (request.getAttribute(ApiSessionConfiguration.USER) instanceof User user) {
            return user;
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }

    public Integer userId() {
        return user().getUser_id();
    }

    public boolean isTeacher() {
        return "teacher".equals(user().getRole());
    }

    public void requireTeacher() {
        require(isTeacher());
    }

    public void requireStudent() {
        require(!isTeacher());
    }

    public void require(boolean allowed) {
        if (!allowed) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }

    public Set<Long> classroomIds() {
        if (classroomIds == null) {
            classroomIds = isTeacher()
                    ? classrooms.findIdsByTeacherId(userId())
                    : enrollments.findClassroomIdsByStudentId(userId());
        }
        return classroomIds;
    }

    public boolean canReadClassroom(Long id) {
        return id != null && classroomIds().contains(id);
    }

    public void requireClassroomOwner(Long id) {
        requireTeacher();
        require(canReadClassroom(id));
    }

    public boolean canReadAssignment(Assignment assignment) {
        return canReadClassroom(assignment.getClassroomId());
    }

    public boolean canReadAssignment(Long id) {
        return id != null && assignments.findById(id).filter(this::canReadAssignment).isPresent();
    }

    public void requireAssignmentOwner(Long id) {
        requireTeacher();
        require(canReadAssignment(id));
    }

    public boolean canReadSubmission(Submission submission) {
        if (!isTeacher()) {
            return Objects.equals(userId(), submission.getStudent_id());
        }
        Integer assignmentId = submission.getAssignment_id();
        return assignmentId != null && canReadAssignment(assignmentId.longValue());
    }

    public boolean canReadSubmission(Integer id) {
        return id != null && submissions.findById(id).filter(this::canReadSubmission).isPresent();
    }

    public void requireGradingAccess(Integer id) {
        requireTeacher();
        require(canReadSubmission(id));
    }

    public boolean canReadEnrollment(Enrollment enrollment) {
        return isTeacher() ? canReadClassroom(enrollment.getClassroom_id())
                : Objects.equals(userId(), enrollment.getStudent_id());
    }

    public boolean canReadRubric(Rubric rubric) {
        return rubric.getAssignment_id() == null ? isTeacher() && Objects.equals(userId(), rubric.getOwnerId())
                : canReadAssignment(rubric.getAssignment_id());
    }

    public boolean canReadRubric(Integer id) {
        return id != null && rubrics.findById(id).filter(this::canReadRubric).isPresent();
    }
}
