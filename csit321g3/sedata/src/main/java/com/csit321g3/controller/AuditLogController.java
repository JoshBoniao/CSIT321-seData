package com.csit321g3.controller;
import com.csit321g3.security.ClassroomAccess;
import com.csit321g3.entity.AuditLog;
import com.csit321g3.service.AuditLogService;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
@RestController 
@RequestMapping("/api/audit")
public class AuditLogController {
    @Autowired
    private ClassroomAccess access;

    @Autowired
    AuditLogService aserv;

    public AuditLogController() {
    }

    // C - Create
    @PostMapping("/post")
    public AuditLog postAuditLog(@RequestBody AuditLog auditLog) {
        access.requireTeacher();
        auditLog.setId(null);
        auditLog.setUserId(access.userId().longValue());
        return aserv.postAuditLog(auditLog);
    }

    // R - Read
    @GetMapping("/get")
    public List<AuditLog> getAllAuditLogs() {
        access.requireTeacher();
        return aserv.getAllAuditLogs().stream()
                .filter(entry -> java.util.Objects.equals(access.userId().longValue(), entry.getUserId())).toList();
    }

}
