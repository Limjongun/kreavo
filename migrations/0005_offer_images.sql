ALTER TABLE offers ADD COLUMN image_url TEXT CHECK (
  image_url IS NULL OR (length(image_url) BETWEEN 1 AND 600 AND image_url LIKE 'https://%')
);
