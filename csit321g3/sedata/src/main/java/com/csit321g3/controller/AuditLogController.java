package com.csit321g3.controller;
import com.csit321g3.entity.AuditLog;
import com.csit321g3.service.AuditLogService;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;
@RestController 
@RequestMapping(method = RequestMethod.GET, path = "/audit/api")
@CrossOrigin(origins = "http://localhost:3000")
public class AuditLogController {
    @Autowired
    AuditLogService aserv;

    public AuditLogController() {
    }

    // C - Create
    @PostMapping("/postNewAuditLog")
    public AuditLog postAuditLog(@RequestBody AuditLog auditLog) {
        return aserv.postAuditLog(auditLog);
    }

    // R - Read
    @GetMapping("/getAllAuditLogs")
    public List<AuditLog> getAllAuditLogs() {
        return aserv.getAllAuditLogs();
    }

    // D - Delete
    @DeleteMapping("/deleteAuditLog/{id}")
    public String deleteAuditLog(@PathVariable Long id) {
        return aserv.deleteAuditLog(id);
    }
}
