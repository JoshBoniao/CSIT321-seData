package com.csit321g3.service;

import com.csit321g3.entity.Enrollment;
import com.csit321g3.repository.EnrollmentRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository) {
        this.enrollmentRepository = enrollmentRepository;
    }

    public Enrollment postEnrollment(Enrollment enrollment) {
        return enrollmentRepository.save(enrollment);
    }

    public List<Enrollment> getAllEnrollments() {
        return enrollmentRepository.findAll();
    }

    public Enrollment putEnrollmentById(Integer id, Enrollment newEnrollment) {
        Enrollment enrollment = enrollmentRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Enrollment with ID " + id + " not found."));
        enrollment.setClassroom_id(newEnrollment.getClassroom_id());
        enrollment.setStudent_id(newEnrollment.getStudent_id());
        enrollment.setConsent_given(newEnrollment.getConsent_given());
        enrollment.setJoined_at(newEnrollment.getJoined_at());
        return enrollmentRepository.save(enrollment);
    }

    public String deleteEnrollmentById(Integer id) {
        if (enrollmentRepository.existsById(id)) {
            enrollmentRepository.deleteById(id);
            return "Enrollment with ID " + id + " has been deleted.";
        }
        return "Enrollment with ID " + id + " not found.";
    }
}
