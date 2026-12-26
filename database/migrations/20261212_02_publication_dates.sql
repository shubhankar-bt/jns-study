BEGIN;
UPDATE posts SET published_at=created_at WHERE status='PUBLISHED' AND published_at IS NULL;
COMMIT;
