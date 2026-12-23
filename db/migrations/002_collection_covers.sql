-- A collection can have a chosen cover picture. When it is empty or unpublished,
-- the site uses the first featured work in the collection.
ALTER TABLE collections
  ADD COLUMN IF NOT EXISTS cover_artwork_id INTEGER REFERENCES artworks(id) ON DELETE SET NULL;
