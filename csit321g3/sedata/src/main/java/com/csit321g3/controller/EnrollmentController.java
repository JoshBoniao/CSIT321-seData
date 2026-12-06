package com.csit321g3.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import com.csit321g3.entity.Enrollment;
import com.csit321g3.service.EnrollmentService;
import java.util.List;

@RestController
@RequestMapping("/api/enrollment")
public class EnrollmentController {
    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    @PostMapping("/post")
    public Enrollment postEnrollment(@RequestBody Enrollment enrollment) {
        return enrollmentService.postEnrollment(enrollment);
    }

    @GetMapping("/get")
    public List<Enrollment> getAllEnrollments() {
        return enrollmentService.getAllEnrollments();
    }

    @PutMapping("/put/{id}")
    public Enrollment putEnrollmentById(@PathVariable Integer id, @RequestBody Enrollment newEnrollment) {
        return enrollmentService.putEnrollmentById(id, newEnrollment);
    }

    @DeleteMapping("/delete/{id}")
    public String deleteEnrollmentById(@PathVariable Integer id) {
        return enrollmentService.deleteEnrollmentById(id);
    }
}
