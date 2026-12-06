package com.csit321g3.service;
import com.csit321g3.entity.AuditLog;
import com.csit321g3.repository.AuditLogRepository;
import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
@Service
public class AuditLogService {
    @Autowired
    AuditLogRepository arepo;

    public AuditLogService() {
    }

    // Matches AuditService.record() in class diagram
    public AuditLog record(Long userId, String action, String entityType) {
        AuditLog log = new AuditLog();
        log.setUserId(userId);
        log.setAction(action);
        log.setEntityType(entityType);
        return arepo.save(log);
    }

    // C - Create
    public AuditLog postAuditLog(AuditLog auditLog) {
        return arepo.save(auditLog);
    }

    // R - Read
    public List<AuditLog> getAllAuditLogs() {
        return arepo.findAll();
    }

    public AuditLog getAuditLogById(Long id) {
        return arepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("AuditLog " + id + " does not exist!"));
    }

    // D - Delete
    public String deleteAuditLog(Long id) {
        if (arepo.existsById(id)) {
            arepo.deleteById(id);
            return "AuditLog " + id + " is successfully deleted!";
        }
        return "AuditLog " + id + " does not exist!";
    }
}
