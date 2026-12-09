-- Apply once to databases created with the older export.
-- Resolve any rows returned by this query before adding the constraint.
SELECT s.id, s.assignment_id
FROM submission s
LEFT JOIN assignment a ON a.id = s.assignment_id
WHERE a.id IS NULL;

ALTER TABLE submission
  MODIFY COLUMN assignment_id BIGINT NOT NULL,
  ADD CONSTRAINT fk_submission_assignment FOREIGN KEY (assignment_id)
  REFERENCES assignment (id) ON DELETE RESTRICT;
