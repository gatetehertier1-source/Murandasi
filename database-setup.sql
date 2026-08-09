-- ============================================================
-- MURANDASI — Cloud Database Schema
-- 
-- SETUP INSTRUCTIONS:
-- 1. Go to https://app.supabase.com/ → Select your project
-- 2. Click "SQL Editor" (or go to Database section)
-- 3. Copy ALL the SQL code below
-- 4. Paste into a new query and click "Run"
-- 5. All tables will be created automatically
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE 1: WebAuthn Credentials
-- Stores fingerprint/biometric keys for multi-device access
-- ============================================================
CREATE TABLE IF NOT EXISTS webauthn_credentials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- The credential ID returned from WebAuthn registration
  -- Must be unique per device
  credential_id TEXT NOT NULL UNIQUE,
  
  -- Base64-encoded public key (for verification)
  public_key TEXT NOT NULL,
  
  -- Owner identifier (email or username)
  owner_email TEXT NOT NULL,
  
  -- Human-readable device name (e.g., "iPhone", "Laptop")
  device_name TEXT,
  
  -- When this credential was registered
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Last time this credential was used
  last_verified TIMESTAMP,
  
  -- Soft delete flag
  deleted_at TIMESTAMP NULL
);

-- Index for fast lookup by owner
CREATE INDEX IF NOT EXISTS idx_webauthn_owner ON webauthn_credentials(owner_email);

-- ============================================================
-- TABLE 2: Albums (Folders for organizing photos)
-- ============================================================
CREATE TABLE IF NOT EXISTS albums (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Album name (e.g., "Family", "Vacation", "Amii")
  name TEXT NOT NULL,
  
  -- Owner identifier
  owner_email TEXT NOT NULL,
  
  -- Album description
  description TEXT,
  
  -- Thumbnail image URL (optional)
  thumbnail_url TEXT,
  
  -- When created
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- When last modified
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Soft delete
  deleted_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_albums_owner ON albums(owner_email);

-- ============================================================
-- TABLE 3: Pictures (Photo metadata and storage references)
-- ============================================================
CREATE TABLE IF NOT EXISTS pictures (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Photo title
  title TEXT,
  
  -- Photo description/notes
  description TEXT,
  
  -- Public URL from cloud storage (Supabase Storage)
  -- Format: https://[project].supabase.co/storage/v1/object/public/photos/[storage_path]
  image_url TEXT NOT NULL,
  
  -- Path within storage bucket (relative path)
  -- Format: albums/[album-id]/[filename] or general/[filename]
  storage_path TEXT NOT NULL UNIQUE,
  
  -- Reference to album (optional, can be NULL for "General" album)
  album_id UUID REFERENCES albums(id) ON DELETE SET NULL,
  
  -- Owner identifier
  owner_email TEXT NOT NULL,
  
  -- Image metadata
  width INTEGER,
  height INTEGER,
  file_size INTEGER,
  mime_type TEXT DEFAULT 'image/jpeg',
  
  -- When uploaded
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- When last modified
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Soft delete
  deleted_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_pictures_owner ON pictures(owner_email);
CREATE INDEX IF NOT EXISTS idx_pictures_album ON pictures(album_id);
CREATE INDEX IF NOT EXISTS idx_pictures_created ON pictures(created_at DESC);

-- ============================================================
-- TABLE 4: Notes (Text notes/documents)
-- ============================================================
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Note title
  title TEXT NOT NULL,
  
  -- Note content (full text)
  content TEXT,
  
  -- Owner identifier
  owner_email TEXT NOT NULL,
  
  -- When created
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- When last modified
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Soft delete
  deleted_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_notes_owner ON notes(owner_email);
CREATE INDEX IF NOT EXISTS idx_notes_created ON notes(created_at DESC);

-- ============================================================
-- TABLE 5: Files (File storage metadata)
-- ============================================================
CREATE TABLE IF NOT EXISTS files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- File title
  title TEXT NOT NULL,
  
  -- File description
  description TEXT,
  
  -- Public URL from cloud storage
  file_url TEXT NOT NULL,
  
  -- Path within storage bucket
  storage_path TEXT NOT NULL UNIQUE,
  
  -- Owner identifier
  owner_email TEXT NOT NULL,
  
  -- File metadata
  file_size INTEGER,
  mime_type TEXT,
  
  -- When uploaded
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- When last modified
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Soft delete
  deleted_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS idx_files_owner ON files(owner_email);

-- ============================================================
-- STORAGE BUCKET SETUP
-- ============================================================
/*
   After creating tables above, set up Storage:
   
   1. Go to Supabase Dashboard → Storage
   2. Click "New bucket"
   3. Name: "photos" (or your preferred name)
   4. Set Public (allow public URLs)
   5. Click "Create bucket"
   
   OR use SQL (uncomment below if available):
*/

-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('photos', 'photos', true)
-- ON CONFLICT DO NOTHING;

-- ============================================================
-- ROW LEVEL SECURITY (RLS) SETUP
-- ============================================================
/*
   Recommended: Enable RLS for security
   
   For each table, set policies like:
   
   SELECT:
   - Users can see their own data
   - Policy: owner_email = (current user email)
   
   INSERT:
   - Users can only insert their own data
   - Policy: owner_email = (current user email)
   
   UPDATE/DELETE:
   - Users can only modify/delete their own data
   
   NOTE: For this demo, RLS can be disabled if you're in development.
   For production, ENABLE IT via:
   - Supabase Dashboard → Authentication → Policies
*/

-- ============================================================
-- EXAMPLE DATA (for testing)
-- ============================================================
/*
-- Insert test album
INSERT INTO albums (name, owner_email, description)
VALUES 
  ('Family', 'you@example.com', 'Family photos'),
  ('Vacation', 'you@example.com', 'Travel memories');

-- Insert test note
INSERT INTO notes (title, content, owner_email)
VALUES 
  ('My First Note', 'This is a test note stored in the cloud!', 'you@example.com');
*/

-- ============================================================
-- CLEANUP (if you need to reset)
-- ============================================================
/*
-- Drop all tables (CAUTION: This deletes all data)
-- DROP TABLE IF EXISTS pictures CASCADE;
-- DROP TABLE IF EXISTS notes CASCADE;
-- DROP TABLE IF EXISTS files CASCADE;
-- DROP TABLE IF EXISTS albums CASCADE;
-- DROP TABLE IF EXISTS webauthn_credentials CASCADE;
*/
