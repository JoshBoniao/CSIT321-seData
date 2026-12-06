package com.csit321g3.repository;
import com.csit321g3.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
@Repository 
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    
}
