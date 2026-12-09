package com.csit321g3.service;

import com.csit321g3.repository.AttachmentDeletionRepository;
import com.csit321g3.repository.SubmissionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;

@Component
public class RetentionCleanup {
    private static final Logger LOG = LoggerFactory.getLogger(RetentionCleanup.class);
    private static final PageRequest PAGE = PageRequest.of(0, 100);

    private final SubmissionRepository submissions;
    private final AttachmentDeletionRepository attachments;
    private final SubmissionCleanupService cleanup;

    public RetentionCleanup(SubmissionRepository submissions, AttachmentDeletionRepository attachments,
            SubmissionCleanupService cleanup) {
        this.submissions = submissions;
        this.attachments = attachments;
        this.cleanup = cleanup;
    }

    @Scheduled(fixedDelayString = "${app.privacy.cleanup-delay-ms:60000}",
            initialDelayString = "${app.privacy.cleanup-delay-ms:60000}")
    public void run() {
        LocalDateTime cutoff = LocalDateTime.now();
        try {
            purgeExpiredSubmissions(cutoff);
        } finally {
            removeQueuedFiles();
        }
    }

    private void purgeExpiredSubmissions(LocalDateTime cutoff) {
        int after = 0;
        while (true) {
            var expired = submissions.findExpiredIds(cutoff, after, PAGE);
            if (expired.isEmpty()) {
                return;
            }
            for (Integer id : expired) {
                try {
                    cleanup.purgeExpired(id, cutoff);
                } catch (RuntimeException e) {
                    LOG.warn("Unable to purge expired submission {}. It will be retried.", id, e);
                }
                after = id;
            }
        }
    }

    private void removeQueuedFiles() {
        String after = "";
        while (true) {
            var queued = attachments.findQueuedFiles(after, PAGE);
            if (queued.isEmpty()) {
                return;
            }
            for (String filename : queued) {
                try {
                    cleanup.deleteQueuedAttachment(filename);
                } catch (IOException | RuntimeException e) {
                    LOG.warn("Unable to remove a queued submission attachment. It will be retried.", e);
                }
                after = filename;
            }
        }
    }
}
