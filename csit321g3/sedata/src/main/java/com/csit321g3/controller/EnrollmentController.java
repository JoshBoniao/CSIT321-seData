package com.csit321g3.controller;

import com.csit321g3.entity.Enrollment;
import com.csit321g3.security.ClassroomAccess;
import com.csit321g3.service.EnrollmentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enrollment")
public class EnrollmentController {
    private final EnrollmentService enrollmentService;
    private final ClassroomAccess access;

    public EnrollmentController(EnrollmentService enrollmentService, ClassroomAccess access) {
        this.enrollmentService = enrollmentService;
        this.access = access;
    }

    @PostMapping("/post")
    public EnrollmentService.JoinedClassroom join(@RequestBody JoinRequest request) {
        access.requireStudent();
        return enrollmentService.joinByCode(request.classCode(), access.userId());
    }

    @GetMapping("/get")
    public List<Enrollment> getAllEnrollments() {
        return enrollmentService.getAllEnrollments().stream().filter(access::canReadEnrollment).toList();
    }

    public record JoinRequest(String classCode) {}
}
