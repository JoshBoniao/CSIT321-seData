package com.csit321g3.repository;

import com.csit321g3.entity.DeletionRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeletionRequestRepository
        extends JpaRepository<DeletionRequest, Integer> {

    // Retrieve requests belonging to a student
    @Query("""
            SELECT d FROM DeletionRequest d
            WHERE d.student_id = :studentId
            ORDER BY d.requested_at DESC, d.id DESC
            """)
    List<DeletionRequest> findByStudentId(
            @Param("studentId") Integer studentId);

    // Retrieve requests belonging to a classroom
    @Query("""
            SELECT d FROM DeletionRequest d
            WHERE d.classroom_id = :classroomId
            ORDER BY d.requested_at DESC, d.id DESC
            """)
    List<DeletionRequest> findByClassroomId(
            @Param("classroomId") Integer classroomId);

    // Retrieve an existing request for a submission
    @Query("""
            SELECT d FROM DeletionRequest d
            WHERE d.submission_id = :submissionId
            """)
    Optional<DeletionRequest> findBySubmissionId(
            @Param("submissionId") Integer submissionId);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from DeletionRequest d where d.submission_id = :submissionId")
    Optional<DeletionRequest> findBySubmissionIdForUpdate(Integer submissionId);

    // Retrieve requests by status
    List<DeletionRequest> findByStatus(String status);

    // Retrieve classroom requests by status
    @Query("""
            SELECT d FROM DeletionRequest d
            WHERE d.classroom_id = :classroomId
            AND d.status = :status
            ORDER BY d.requested_at DESC, d.id DESC
            """)
    List<DeletionRequest> findByClassroomIdAndStatus(
            @Param("classroomId") Integer classroomId,
            @Param("status") String status);

    // Lock a deletion request while it is being processed
    @Query(value = """
            SELECT * FROM deletion_request
            WHERE id = :requestId
            FOR UPDATE
            """, nativeQuery = true)
    Optional<DeletionRequest> findByIdForUpdate(
            @Param("requestId") Integer requestId);

    // Check whether a teacher owns a classroom
    @Query(value = """
            SELECT COUNT(*)
            FROM classroom c
            WHERE c.id = :classroomId
            AND c.teacher_id = :teacherId
            """, nativeQuery = true)
    long countClassroomOwnership(
            @Param("classroomId") Integer classroomId,
            @Param("teacherId") Integer teacherId);

    // Retrieve deletion requests from classrooms owned by a teacher
    @Query(value = """
            SELECT d.*
            FROM deletion_request d
            INNER JOIN classroom c
                ON d.classroom_id = c.id
            WHERE c.teacher_id = :teacherId
            ORDER BY d.requested_at DESC, d.id DESC
            """, nativeQuery = true)
    List<DeletionRequest> findByTeacherId(
            @Param("teacherId") Integer teacherId);
}