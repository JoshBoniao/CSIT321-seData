-- Apply to a legacy SeData database with the backend stopped.
-- Back up the database first. The DDL commits separately on MySQL and MariaDB.
-- Resolve any orphaned classroom references before running this migration.
-- When retrying an interrupted migration, run the entire file again.

SET @sedata_classroom_ddl = IF(
  EXISTS (
    SELECT 1 FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'assignment'
      AND CONSTRAINT_TYPE = 'FOREIGN KEY' AND CONSTRAINT_NAME = 'fk_assignment_classroom'
  ),
  'ALTER TABLE assignment DROP FOREIGN KEY fk_assignment_classroom',
  'SELECT 1'
);
PREPARE sedata_classroom_stmt FROM @sedata_classroom_ddl;
EXECUTE sedata_classroom_stmt;
DEALLOCATE PREPARE sedata_classroom_stmt;

SET @sedata_classroom_ddl = IF(
  EXISTS (
    SELECT 1 FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = 'deletion_request'
      AND CONSTRAINT_TYPE = 'FOREIGN KEY' AND CONSTRAINT_NAME = 'fk_deletion_classroom'
  ),
  'ALTER TABLE deletion_request DROP FOREIGN KEY fk_deletion_classroom',
  'SELECT 1'
);
PREPARE sedata_classroom_stmt FROM @sedata_classroom_ddl;
EXECUTE sedata_classroom_stmt;
DEALLOCATE PREPARE sedata_classroom_stmt;

ALTER TABLE classroom MODIFY COLUMN id BIGINT NOT NULL AUTO_INCREMENT;
ALTER TABLE assignment
  MODIFY COLUMN classroom_id BIGINT NOT NULL,
  ADD CONSTRAINT fk_assignment_classroom FOREIGN KEY (classroom_id)
  REFERENCES classroom (id) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE deletion_request
  MODIFY COLUMN classroom_id BIGINT NOT NULL,
  ADD CONSTRAINT fk_deletion_classroom FOREIGN KEY (classroom_id)
  REFERENCES classroom (id) ON DELETE CASCADE;
