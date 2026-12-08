package com.csit321g3.repository;

import com.csit321g3.entity.Challenge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.List;

@Repository
public interface ChallengeRepository
                extends JpaRepository<Challenge, Integer> {

        @Query("SELECT c FROM Challenge c WHERE c.submission_id = :submissionId")
        List<Challenge> findBySubmissionId(
                        @Param("submissionId") Integer submissionId);

        List<Challenge> findByStatus(String status);

        // Delete challenges associated with a submission
        @Modifying
        @Query("""
                        DELETE FROM Challenge c
                        WHERE c.submission_id = :submissionId
                        """)
        int deleteBySubmissionId(
                        @Param("submissionId") Integer submissionId);
}