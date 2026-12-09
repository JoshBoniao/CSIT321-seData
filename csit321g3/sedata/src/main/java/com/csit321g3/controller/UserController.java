package com.csit321g3.controller;

import com.csit321g3.security.ClassroomAccess;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.csit321g3.dto.UserSummary;
import com.csit321g3.repository.UserRepository;

@RestController
@RequestMapping("/api/user")
public class UserController {
    @Autowired
    private ClassroomAccess access;

    private final UserRepository users;

    @Autowired
    private com.csit321g3.repository.EnrollmentRepository enrollments;

    public UserController(UserRepository users) {
        this.users = users;
    }

    @GetMapping("/get")
    public List<UserSummary> getAllUsers() {
        access.requireTeacher();
        var classroomIds = access.classroomIds();
        if (classroomIds.isEmpty()) {
            return List.of();
        }
        return users.findAllById(enrollments.findStudentIdsByClassroomIds(classroomIds))
                .stream().map(UserSummary::from).toList();
    }
}
