package com.csit321g3.repository;

import com.csit321g3.entity.AttachmentDeletion;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface AttachmentDeletionRepository extends JpaRepository<AttachmentDeletion, String> {
    @Query("select a.filename from AttachmentDeletion a where a.filename > :after order by a.filename")
    List<String> findQueuedFiles(String after, Pageable page);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from AttachmentDeletion a where a.filename = :filename")
    Optional<AttachmentDeletion> findByFilenameForUpdate(String filename);
}
