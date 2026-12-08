package com.csit321g3.repository;
import com.csit321g3.entity.Rubric;

import java.util.Optional;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface RubricRepository extends JpaRepository<Rubric, Integer> {

    @Query("SELECT r FROM Rubric r WHERE r.assignment_id = :assignmentId")
    Optional<Rubric> findByAssignmentId(@Param("assignmentId") Long assignmentId);

}
