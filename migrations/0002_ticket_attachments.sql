
ALTER TABLE tickets ADD COLUMN attachment_key TEXT;
ALTER TABLE tickets ADD COLUMN attachment_content_type TEXT;
ALTER TABLE tickets ADD COLUMN attachment_size INTEGER;
