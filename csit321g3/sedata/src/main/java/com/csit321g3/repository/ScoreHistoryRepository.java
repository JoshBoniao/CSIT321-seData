package com.csit321g3.repository;

import com.csit321g3.entity.ScoreHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Modifying;

import java.util.List;

@Repository
public interface ScoreHistoryRepository
                extends JpaRepository<ScoreHistory, Integer> {

        @Query("SELECT s FROM ScoreHistory s " +
                        "WHERE s.submission_id = :submissionId " +
                        "ORDER BY s.finalized_at DESC, s.id DESC")
        List<ScoreHistory> findBySubmissionId(
                        @Param("submissionId") Integer submissionId);

        @Query("SELECT s FROM ScoreHistory s " +
                        "WHERE s.challenge_id = :challengeId " +
                        "ORDER BY s.finalized_at DESC, s.id DESC")
        List<ScoreHistory> findByChallengeId(
                        @Param("challengeId") Integer challengeId);

        // Delete score history associated with a submission
        @Modifying
        @Query("""
                        DELETE FROM ScoreHistory s
                        WHERE s.submission_id = :submissionId
                        """)
        int deleteBySubmissionId(
                        @Param("submissionId") Integer submissionId);
}