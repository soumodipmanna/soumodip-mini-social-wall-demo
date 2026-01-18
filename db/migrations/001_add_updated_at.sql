ALTER TABLE posts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();
UPDATE posts SET updated_at = created_at WHERE updated_at IS NULL;
