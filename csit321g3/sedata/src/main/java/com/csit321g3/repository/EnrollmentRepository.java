package com.csit321g3.repository;
import com.csit321g3.entity.Enrollment;

import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {
    @org.springframework.data.jpa.repository.Query("""
            select count(e) > 0 from Enrollment e
            where e.classroom_id = :classroomId and e.student_id = :studentId
            """)
    boolean isEnrolled(Long classroomId, Integer studentId);

    @org.springframework.data.jpa.repository.Query("select e.classroom_id from Enrollment e where e.student_id = :studentId")
    java.util.Set<Long> findClassroomIdsByStudentId(Integer studentId);

    @org.springframework.data.jpa.repository.Query("select e.student_id from Enrollment e where e.classroom_id in :classroomIds")
    java.util.Set<Integer> findStudentIdsByClassroomIds(java.util.Set<Long> classroomIds);

}
