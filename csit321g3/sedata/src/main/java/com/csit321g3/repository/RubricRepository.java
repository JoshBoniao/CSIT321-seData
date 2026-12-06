package com.csit321g3.repository;
import com.csit321g3.entity.Rubric;

import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;

@Repository
public interface RubricRepository extends JpaRepository<Rubric, Integer> {

}
