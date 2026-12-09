package com.csit321g3.service;

import com.csit321g3.entity.Classroom;
import com.csit321g3.entity.Enrollment;
import com.csit321g3.repository.ClassroomRepository;
import com.csit321g3.repository.EnrollmentRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollments;
    private final ClassroomRepository classrooms;

    public EnrollmentService(EnrollmentRepository enrollments, ClassroomRepository classrooms) {
        this.enrollments = enrollments;
        this.classrooms = classrooms;
    }

    public JoinedClassroom joinByCode(String code, Integer studentId) {
        if (code == null || code.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a classroom code.");
        }
        Classroom classroom = classrooms.findByClassCode(code.trim().toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Classroom code not found."));
        var enrollment = new Enrollment(classroom.getId(), studentId, false, LocalDateTime.now());
        try {
            return new JoinedClassroom(classroom, enrollments.saveAndFlush(enrollment));
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already joined this classroom.", e);
        }
    }

    public List<Enrollment> getAllEnrollments() {
        return enrollments.findAll();
    }

    public record JoinedClassroom(Classroom classroom, Enrollment enrollment) {}
}
