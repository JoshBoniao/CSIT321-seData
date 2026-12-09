-- Retain the assignment linked to a deletion request after its submission is removed.
-- Existing completed requests remain supported by a classroom/title fallback.
SET @sedata_deletion_assignment_ddl = IF(
  EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'deletion_request'
      AND COLUMN_NAME = 'assignment_id'
  ),
  'SELECT 1',
  'ALTER TABLE deletion_request ADD COLUMN assignment_id BIGINT NULL'
);
PREPARE sedata_deletion_assignment_stmt FROM @sedata_deletion_assignment_ddl;
EXECUTE sedata_deletion_assignment_stmt;
DEALLOCATE PREPARE sedata_deletion_assignment_stmt;
