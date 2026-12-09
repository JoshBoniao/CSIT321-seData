package com.csit321g3.repository;

import com.csit321g3.entity.AttachmentDeletion;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface AttachmentDeletionRepository extends JpaRepository<AttachmentDeletion, String> {
    @Query("select a.filename from AttachmentDeletion a where a.filename > :after order by a.filename")
    List<String> findQueuedFiles(String after, Pageable page);

    @Query(value = "select * from attachment_deletion where filename = :filename for update", nativeQuery = true)
    Optional<AttachmentDeletion> findByFilenameForUpdate(String filename);
}
