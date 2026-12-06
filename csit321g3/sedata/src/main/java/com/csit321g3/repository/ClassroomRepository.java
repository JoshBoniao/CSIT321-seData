package com.csit321g3.repository;
import com.csit321g3.entity.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
@Repository 
public interface ClassroomRepository extends JpaRepository<Classroom, Long> {
    boolean existsByClassCode(String classCode);
}
