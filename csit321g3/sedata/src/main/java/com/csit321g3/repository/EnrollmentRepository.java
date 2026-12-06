package com.csit321g3.repository;
import com.csit321g3.entity.Enrollment;

import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {

}
