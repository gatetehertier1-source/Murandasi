/* ============================================================
   MURANDASI — Cloud Configuration
   
   STEP 1: Get your Supabase credentials from:
   https://app.supabase.com/project/[YOUR-PROJECT-ID]/settings/api
   
   STEP 2: Copy your values to the placeholders below:
   ============================================================ */

// ============================================================
// SUPABASE CONFIGURATION
// ============================================================
// WHERE TO FIND THESE VALUES:
// 1. Go to https://app.supabase.com/
// 2. Select your project
// 3. Click "Settings" (gear icon) → "API"
// 4. Copy the following values:

const SUPABASE_CONFIG = {
  // SUPABASE URL: Copy from "Project URL" field
  // Format: https://[project-id].supabase.co
  url: 'https://miuhkplndrqxndmoxcov.supabase.co',
  
  // ANON KEY: Copy from "anon public" field under "Project API keys"
  // This is safe to expose in browser code
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pdWhrcGxuZHJxeG5kbW94Y292Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYyMjc0NjcsImV4cCI6MjEwMTgwMzQ2N30.1wOpozGnNlo-bSe0EHC3B6cQjhrkiKdkiRTQqLqAYlU',
  
  // STORAGE BUCKET NAME: The name of your storage bucket for images
  // You must create this in Supabase: Storage → Buckets
  // Recommendation: name it 'photos' or 'gallery'
  storageBucket: 'media-vault',
};

// ============================================================
// VERIFICATION STEPS
// ============================================================
console.log('🔧 MURANDASI Cloud Setup');
console.log('1. ✅ Supabase URL configured:', !!SUPABASE_CONFIG.url.includes('supabase.co'));
console.log('2. ✅ API Key configured:', SUPABASE_CONFIG.anonKey.length > 20);
console.log('3. ✅ Storage bucket configured:', !!SUPABASE_CONFIG.storageBucket);

// ============================================================
// SUPABASE TABLES SCHEMA
// ============================================================
/* 
   After configuring above, create these tables in Supabase:
   
   1. TABLE: webauthn_credentials
      - id (uuid, primary key)
      - credential_id (text, unique) — the credential ID from WebAuthn
      - public_key (text) — base64-encoded public key
      - owner_email (text) — device owner identifier
      - device_name (text) — device label
      - created_at (timestamp)
      - last_verified (timestamp)
   
   2. TABLE: pictures
      - id (uuid, primary key)
      - title (text)
      - description (text)
      - image_url (text) — public URL from storage
      - storage_path (text) — path in storage bucket
      - album_id (uuid, foreign key → albums)
      - owner_email (text)
      - created_at (timestamp)
      - updated_at (timestamp)
   
   3. TABLE: albums
      - id (uuid, primary key)
      - name (text)
      - owner_email (text)
      - created_at (timestamp)
   
   4. TABLE: notes
      - id (uuid, primary key)
      - title (text)
      - content (text)
      - owner_email (text)
      - created_at (timestamp)
      - updated_at (timestamp)

   See database-setup.sql for complete schema.
*/

// ============================================================
// HELPER: Initialize Supabase Client
// ============================================================
window.supabase = null;

async function initializeSupabase() {
  if (window.supabase) return window.supabase;
  
  // Load Supabase library from CDN
  if (!window.supabaseModule) {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    script.onload = () => {
      console.log('✅ Supabase library loaded');
    };
    document.head.appendChild(script);
    
    // Wait for library to load
    await new Promise(resolve => {
      const check = setInterval(() => {
        if (window.supabase_js) {
          clearInterval(check);
          resolve();
        }
      }, 100);
    });
  }
  
  const { createClient } = window.supabase_js;
  window.supabase = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
  
  console.log('✅ Supabase client initialized');
  return window.supabase;
}

// ============================================================
// EXPORT for use in other scripts
// ============================================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SUPABASE_CONFIG, initializeSupabase };
}
