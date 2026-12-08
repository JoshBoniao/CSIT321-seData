package com.csit321g3.repository;
import com.csit321g3.entity.RubricCriterion;

import java.util.List;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface RubricCriterionRepository extends JpaRepository<RubricCriterion, Integer> {

    @Query("SELECT c FROM RubricCriterion c WHERE c.rubric_id = :rubricId")
    List<RubricCriterion> findByRubricId(@Param("rubricId") Integer rubricId);

}
