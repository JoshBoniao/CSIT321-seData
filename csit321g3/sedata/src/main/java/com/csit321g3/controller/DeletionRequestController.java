package com.csit321g3.controller;

import com.csit321g3.security.ClassroomAccess;
import com.csit321g3.service.DeletionRequestService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

@RestController
@RequestMapping("/api/deletion-requests")
@ConditionalOnProperty(name = "app.privacy.demo-enabled", havingValue = "true")
public class DeletionRequestController {
    @Autowired
    private ClassroomAccess access;

    @Autowired
    private DeletionRequestService deletionRequestService;

    // Create a student deletion request
    @PostMapping("/post")
    public ResponseEntity<?> createRequest(
            @RequestParam("submission_id") Integer submissionId,
            @RequestParam("student_id") Integer studentId) {
        access.requireStudent();
        access.require(access.userId().equals(studentId));

        try {

            return ResponseEntity.status(201)
                    .body(deletionRequestService.createRequest(
                            submissionId,
                            studentId));

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (IllegalStateException e) {

            return ResponseEntity.status(409)
                    .body(e.getMessage());
        }
    }

    // Retrieve a student's deletion requests
    @GetMapping("/student/{id}")
    public ResponseEntity<?> getRequestsByStudent(
            @PathVariable Integer id) {
        access.requireStudent();
        access.require(access.userId().equals(id));

        try {

            return ResponseEntity.ok(
                    deletionRequestService.getRequestsByStudent(id));

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Retrieve requests from a teacher's classrooms
    @GetMapping("/teacher/{id}")
    public ResponseEntity<?> getRequestsByTeacher(
            @PathVariable Integer id) {
        access.requireTeacher();
        access.require(access.userId().equals(id));

        try {

            return ResponseEntity.ok(
                    deletionRequestService.getRequestsByTeacher(id));

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Approve a deletion request
    @PutMapping("/approve/{id}")
    public ResponseEntity<?> approveRequest(
            @PathVariable Integer id,
            @RequestParam("teacher_id") Integer teacherId) {
        access.requireTeacher();
        access.require(access.userId().equals(teacherId));

        try {

            return ResponseEntity.ok(
                    deletionRequestService.approveRequest(
                            id,
                            teacherId));

        } catch (SecurityException e) {

            return ResponseEntity.status(403)
                    .body(e.getMessage());

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (IllegalStateException e) {

            return ResponseEntity.status(409)
                    .body(e.getMessage());
        }
    }
}