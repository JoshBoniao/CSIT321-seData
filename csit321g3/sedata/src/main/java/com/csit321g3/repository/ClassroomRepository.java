package com.csit321g3.repository;
import com.csit321g3.entity.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
@Repository 
public interface ClassroomRepository extends JpaRepository<Classroom, Long> {
    java.util.Optional<Classroom> findByClassCode(String classCode);

    @org.springframework.data.jpa.repository.Query("select c.id from Classroom c where c.teacherId = :teacherId")
    java.util.Set<Long> findIdsByTeacherId(Integer teacherId);

    boolean existsByClassCode(String classCode);
}
