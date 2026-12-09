package com.csit321g3.repository;

import com.csit321g3.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SubmissionRepository
        extends JpaRepository<Submission, Integer> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select s from Submission s where s.id = :id")
    java.util.Optional<Submission> findByIdForUpdate(Integer id);

    @org.springframework.data.jpa.repository.Query("""
            select s.id from Submission s
            where s.delete_after <= :cutoff and s.id > :after order by s.id
            """)
    java.util.List<Integer> findExpiredIds(java.time.LocalDateTime cutoff, Integer after,
            org.springframework.data.domain.Pageable page);

    @org.springframework.data.jpa.repository.Query("""
            select count(s) > 0 from Submission s where s.assignment_id = :assignmentId
            """)
    boolean hasSubmissionsForAssignment(Long assignmentId);

    @org.springframework.data.jpa.repository.Query("""
            select count(s) > 0 from Submission s
            join Assignment a on s.assignment_id = a.id
            where a.classroomId = :classroomId
            """)
    boolean hasSubmissionsForClassroom(Long classroomId);

}