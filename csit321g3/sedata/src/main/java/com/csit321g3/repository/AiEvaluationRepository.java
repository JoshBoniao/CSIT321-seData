package com.csit321g3.repository;

import com.csit321g3.entity.AiEvaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AiEvaluationRepository
                extends JpaRepository<AiEvaluation, Integer> {

        @Query("SELECT a FROM AiEvaluation a WHERE a.submission_id = :submissionId")
        Optional<AiEvaluation> findBySubmissionId(
                        @Param("submissionId") Integer submissionId);

        // Delete AI evaluations associated with a submission
        @Modifying
        @Query("""
                        DELETE FROM AiEvaluation a
                        WHERE a.submission_id = :submissionId
                        """)
        int deleteBySubmissionId(
                        @Param("submissionId") Integer submissionId);
}