package com.csit321g3.service;

import com.csit321g3.entity.Assignment;
import com.csit321g3.entity.DeletionRequest;
import com.csit321g3.entity.Submission;
import com.csit321g3.repository.AssignmentRepository;
import com.csit321g3.repository.DeletionRequestRepository;
import com.csit321g3.repository.SubmissionRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@Service
public class DeletionRequestService {

        @Autowired
        private DeletionRequestRepository deletionRequestRepository;

        @Autowired
        private SubmissionRepository submissionRepository;

        @Autowired
        private AssignmentRepository assignmentRepository;

        @Autowired
        private SubmissionCleanupService submissionCleanupService;

        // Create a student deletion request
        @Transactional
        public DeletionRequest createRequest(
                        Integer submissionId,
                        Integer studentId) {

                // Validate required IDs
                if (submissionId == null || submissionId <= 0) {
                        throw new IllegalArgumentException(
                                        "A valid submission ID is required.");
                }

                if (studentId == null || studentId <= 0) {
                        throw new IllegalArgumentException(
                                        "A valid student ID is required.");
                }

                // Retrieve the original submission
                Submission submission = submissionRepository
                                .findByIdForUpdate(submissionId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Submission not found."));

                // Check submission ownership
                if (!Objects.equals(
                                submission.getStudent_id(),
                                studentId)) {

                        throw new IllegalArgumentException(
                                        "You cannot request deletion of another student's submission.");
                }

                // Prevent duplicate deletion requests
                if (deletionRequestRepository
                                .findBySubmissionId(submissionId)
                                .isPresent()) {

                        throw new IllegalStateException(
                                        "A deletion request already exists for this submission.");
                }

                // Retrieve the associated assignment
                Assignment assignment = assignmentRepository
                                .findById(submission.getAssignment_id())
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Associated assignment not found."));

                if (assignment.getClassroomId() == null) {
                        throw new IllegalStateException(
                                        "The assignment has no associated classroom.");
                }

                // Create the deletion request
                DeletionRequest request = new DeletionRequest();

                request.setSubmission_id(submissionId);
                request.setAssignment_id(assignment.getId());
                request.setStudent_id(studentId);

                request.setClassroom_id(assignment.getClassroomId());

                request.setAssignment_title(
                                assignment.getTitle() != null
                                                ? assignment.getTitle()
                                                : "Untitled Assignment");

                request.setStatus(DeletionRequest.PENDING);
                request.setRequested_at(LocalDateTime.now());

                request.setProcessed_at(null);
                request.setProcessed_by(null);

                // Persist the request
                try {

                        return deletionRequestRepository.saveAndFlush(request);

                } catch (DataIntegrityViolationException e) {

                        throw new IllegalStateException(
                                        "Unable to save deletion request due to a database constraint.",
                                        e);
                }
        }

        // Retrieve all deletion requests belonging to a student
        @Transactional(readOnly = true)
        public List<DeletionRequest> getRequestsByStudent(
                        Integer studentId) {

                if (studentId == null || studentId <= 0) {
                        throw new IllegalArgumentException(
                                        "A valid student ID is required.");
                }

                return deletionRequestRepository
                                .findByStudentId(studentId);
        }

        // Retrieve deletion requests from a teacher's classrooms
        @Transactional(readOnly = true)
        public List<DeletionRequest> getRequestsByTeacher(
                        Integer teacherId) {

                if (teacherId == null || teacherId <= 0) {
                        throw new IllegalArgumentException(
                                        "A valid teacher ID is required.");
                }

                return deletionRequestRepository
                                .findByTeacherId(teacherId);
        }

        // Approve a deletion request and remove associated data
        @Transactional
        public DeletionRequest approveRequest(
                        Integer requestId,
                        Integer teacherId) {

                // Validate required IDs
                if (requestId == null || requestId <= 0) {
                        throw new IllegalArgumentException(
                                        "A valid request ID is required.");
                }

                if (teacherId == null || teacherId <= 0) {
                        throw new IllegalArgumentException(
                                        "A valid teacher ID is required.");
                }

                // Lock the request during processing
                DeletionRequest request = deletionRequestRepository
                                .findByIdForUpdate(requestId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Deletion request not found."));

                // Check classroom ownership
                long ownershipCount = deletionRequestRepository
                                .countClassroomOwnership(
                                                request.getClassroom_id(),
                                                teacherId);

                if (ownershipCount == 0) {
                        throw new SecurityException(
                                        "You are not authorized to process this request.");
                }

                // Prevent repeated approval
                if (!DeletionRequest.PENDING.equals(
                                request.getStatus())) {

                        throw new IllegalStateException(
                                        "This deletion request has already been processed.");
                }

                // Retrieve the associated submission ID
                Integer submissionId = request.getSubmission_id();

                if (submissionId == null) {
                        throw new IllegalStateException(
                                        "The original submission is no longer available.");
                }

                // Preserve the receipt before deleting the submission
                request.setSubmission_id(null);

                deletionRequestRepository.saveAndFlush(request);

                // Remove the submission and associated data
                submissionCleanupService.deleteSubmissionData(
                                submissionId);

                // Complete the deletion receipt
                request.setStatus(DeletionRequest.COMPLETED);
                request.setProcessed_at(LocalDateTime.now());
                request.setProcessed_by(teacherId);

                return deletionRequestRepository.saveAndFlush(request);
        }
}
