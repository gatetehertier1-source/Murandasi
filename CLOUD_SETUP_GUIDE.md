# MURANDASI Cloud Integration — Complete Setup Guide

## 📋 Quick Start Checklist

- [ ] Step 1: Create Supabase Account & Project
- [ ] Step 2: Create Database Tables
- [ ] Step 3: Create Storage Bucket
- [ ] Step 4: Configure API Keys in JavaScript
- [ ] Step 5: Update HTML Pages to Use Cloud Scripts
- [ ] Step 6: Test Cloud Sync

---

## 🔧 Step 1: Create Supabase Account & Project

### 1.1 Create Account
1. Go to **https://app.supabase.com/**
2. Sign up with email or GitHub
3. Verify your email

### 1.2 Create a New Project
1. Click **"New Project"**
2. Enter project name: `murandasi` (or your choice)
3. Enter a strong database password (save this!)
4. Select region closest to you
5. Click **"Create new project"**
6. Wait for project to initialize (~3-5 minutes)

### 1.3 Get Your Credentials
1. Go to **Settings** → **API** (left sidebar)
2. Copy these values:
   - **Project URL** (format: `https://[project-id].supabase.co`)
   - **anon public key** (under "Project API keys")

---

## 🗄️ Step 2: Create Database Tables

### 2.1 Run the Setup SQL
1. Go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Copy ALL content from `database-setup.sql` in your project
4. Paste into the SQL editor
5. Click **"Run"**
6. Tables will be created automatically ✅

### 2.2 Verify Tables Created
1. Go to **Table Editor** (left sidebar)
2. You should see these tables:
   - ✅ `webauthn_credentials`
   - ✅ `albums`
   - ✅ `pictures`
   - ✅ `notes`
   - ✅ `files`

---

## 📦 Step 3: Create Storage Bucket

### 3.1 Create a New Bucket
1. Go to **Storage** (left sidebar)
2. Click **"New Bucket"**
3. Name: `photos` (important - matches config)
4. Check **"Public bucket"** (allows public image URLs)
5. Click **"Create bucket"**

### 3.2 Configure Bucket Policies (Optional but Recommended)
1. Click on `photos` bucket
2. Go to **Policies** tab
3. Add RLS policies for security (see RLS section below)

---

## 🔑 Step 4: Configure API Keys in JavaScript

### 4.1 Open `public/js/config.js`
Find this section:
```javascript
const SUPABASE_CONFIG = {
  url: 'https://YOUR-PROJECT-ID.supabase.co',
  anonKey: 'YOUR-ANON-KEY-HERE',
  storageBucket: 'photos',
};
```

### 4.2 Replace with Your Values
1. **url**: Paste your Project URL from Step 1.3
2. **anonKey**: Paste your Anon Public Key from Step 1.3
3. **storageBucket**: Keep as `'photos'` (or change if you used different name)

**Example:**
```javascript
const SUPABASE_CONFIG = {
  url: 'https://abcdefgh123.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  storageBucket: 'photos',
};
```

### 4.3 Set Owner Email
In each of these files, find the email variable and update:

**`public/js/webauthn-cloud.js`** (line ~11):
```javascript
const WEBAUTHN_OWNER_EMAIL = 'owner@murandasi.local';
// Change to:
const WEBAUTHN_OWNER_EMAIL = 'your-email@example.com';
```

**`public/js/db-cloud.js`** (line ~5):
```javascript
const DB_OWNER_EMAIL = 'owner@murandasi.local';
// Change to:
const DB_OWNER_EMAIL = 'your-email@example.com';
```

**`public/js/dashboard-cloud.js`** (line ~5):
```javascript
const DASHBOARD_OWNER_EMAIL = 'owner@murandasi.local';
// Change to:
const DASHBOARD_OWNER_EMAIL = 'your-email@example.com';
```

---

## 📄 Step 5: Update HTML Pages to Use Cloud Scripts

### 5.1 Update `index.html` (Login Page)
Add this line in the `<script>` section before other scripts:
```html
<script src="js/config.js"></script>
```

### 5.2 Update `verify.html` (Fingerprint Verification)
Replace old scripts with:
```html
<script src="js/config.js"></script>
<script src="js/webauthn-cloud.js"></script>
<script src="js/auth.js"></script>
```

And update the verification script to use cloud:
```javascript
btn.addEventListener('click', async ()=>{
  err.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Waiting for fingerprint…';
  try{
    // Check cloud first
    const enrolled = await hasEnrolledFingerprints();
    if (!enrolled) {
      window.location.href = 'settings.html?setup=1';
      return;
    }
    
    await verifyFingerprint();
    markFullyVerified();
    window.location.href = 'dashboard.html';
  } catch(e){
    err.textContent = e.message || 'Fingerprint check failed. Try again.';
    btn.disabled = false;
    btn.textContent = 'Use fingerprint';
  }
});
```

### 5.3 Update `settings.html` (Settings Page)
Replace old webauthn.js with webauthn-cloud.js:
```html
<script src="js/config.js"></script>
<script src="js/webauthn-cloud.js"></script>
<script src="js/auth.js"></script>
```

### 5.4 Replace `pictures.html` with `gallery.html`
- Use the new `gallery.html` file
- Update dashboard link to point to gallery

### 5.5 Update `dashboard.html`
Replace old scripts with:
```html
<script src="js/config.js"></script>
<script src="js/db-cloud.js"></script>
<script src="js/dashboard-cloud.js"></script>
<script src="js/auth.js"></script>
```

And update the page script to use cloud data:
```javascript
requireFullAccess();
document.getElementById('logoutBtn').addEventListener('click', logout);

function escapeHtml(text) {
  if (!text) return '';
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

// Dashboard will auto-fetch from cloud via dashboard-cloud.js
```

### 5.6 Create `notes.html` (if needed)
Create a new notes page with:
```html
<script src="js/config.js"></script>
<script src="js/db-cloud.js"></script>
<script src="js/notes-cloud.js"></script>
<script src="js/auth.js"></script>
```

---

## 🧪 Step 6: Test Cloud Sync

### 6.1 Test Registration
1. Open your site: `http://localhost:8000`
2. Enter admin code
3. Go to Settings
4. Register fingerprint
5. **Check Supabase**: Go to Table Editor → `webauthn_credentials`
   - Should see a new row with your credential ✅

### 6.2 Test Photo Upload
1. Go to Gallery
2. Upload a photo (drag or click)
3. **Check Supabase**: Go to Table Editor → `pictures`
   - Should see photo metadata ✅
4. **Check Storage**: Go to Storage → `photos` bucket
   - Should see uploaded image file ✅

### 6.3 Test Cross-Device Sync
1. Upload a photo on Device A
2. Open site on Device B (same browser, or different)
3. Gallery should show the photo from Device A ✅

### 6.4 Test Notes
1. Create a note
2. **Check Supabase**: Go to Table Editor → `notes`
   - Should see note row ✅

---

## 🔒 Row-Level Security (RLS) - Optional but Recommended

### Why RLS?
Without RLS, anyone who finds your Anon Key could access data from other users' accounts. RLS restricts data access to only the owner.

### Enable RLS
1. Go to **Authentication** → **Policies** (left sidebar)
2. For each table, click **"Enable RLS"**
3. Click **"New Policy"** and set:
   - **Policy name**: `owner_only_select`
   - **Command**: SELECT
   - **Policy**: `owner_email = (current_user_id())`
4. Repeat for INSERT, UPDATE, DELETE policies
5. Do this for all tables: `pictures`, `albums`, `notes`, `files`, `webauthn_credentials`

**OR** use this SQL in SQL Editor:
```sql
-- Enable RLS on all tables
ALTER TABLE pictures ENABLE ROW LEVEL SECURITY;
ALTER TABLE albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE webauthn_credentials ENABLE ROW LEVEL SECURITY;

-- Add policies
CREATE POLICY "owner_select" ON pictures FOR SELECT USING (owner_email = current_user_id());
CREATE POLICY "owner_insert" ON pictures FOR INSERT WITH CHECK (owner_email = current_user_id());
CREATE POLICY "owner_update" ON pictures FOR UPDATE USING (owner_email = current_user_id());
CREATE POLICY "owner_delete" ON pictures FOR DELETE USING (owner_email = current_user_id());
-- Repeat for other tables...
```

---

## 📊 Database Schema Reference

### `webauthn_credentials`
Stores biometric/fingerprint enrollment data
- `credential_id`: Unique ID from WebAuthn
- `public_key`: Base64-encoded public key
- `owner_email`: Email of account owner
- `device_name`: Device label (iPhone, Laptop, etc.)
- `created_at`: Enrollment timestamp
- `last_verified`: Last time fingerprint was used

### `albums`
Organizes photos into collections
- `name`: Album name (e.g., "Family", "Vacation")
- `owner_email`: Owner identifier
- `description`: Optional album description
- `thumbnail_url`: Optional cover image

### `pictures`
Photo metadata and cloud references
- `title`: Photo title
- `image_url`: Public URL from storage
- `storage_path`: Path in storage bucket
- `album_id`: Reference to album
- `owner_email`: Owner identifier
- `created_at`: Upload timestamp

### `notes`
Text notes/documents
- `title`: Note title
- `content`: Full note text
- `owner_email`: Owner identifier
- `created_at`: Creation timestamp
- `updated_at`: Last edit timestamp

### `files`
File storage metadata
- `title`: File name
- `file_url`: Public URL from storage
- `storage_path`: Path in storage bucket
- `owner_email`: Owner identifier

---

## 🐛 Troubleshooting

### Problem: "Supabase client not initialized"
**Solution**: Make sure `config.js` is loaded FIRST in your HTML, before other scripts.

### Problem: "Cannot read properties of undefined (reading 'from')"
**Solution**: 
1. Check that SUPABASE_CONFIG.url is set correctly
2. Check that Supabase CDN script loaded: Add to `config.js`:
```javascript
console.log('Supabase object:', typeof window.supabase_js);
```

### Problem: "No anon key found"
**Solution**: 
1. Go to Supabase Settings → API
2. Copy the "anon public" key (NOT the "service_role" key)
3. Paste into config.js

### Problem: "403 Forbidden" when uploading files
**Solution**:
1. Go to Storage → `photos` bucket → Policies
2. Add a policy allowing uploads:
   ```sql
   CREATE POLICY "anon_uploads" ON storage.objects
   FOR INSERT WITH CHECK (bucket_id = 'photos');
   ```

### Problem: Images not loading in gallery
**Solution**:
1. Check Storage bucket is set to **Public**
2. Verify image_url is correct format:
   `https://[project-id].supabase.co/storage/v1/object/public/photos/[path]`
3. Check browser console for 404 errors

---

## 🚀 Deployment Checklist

Before going to production:

- [ ] Enable RLS on all tables
- [ ] Set up auth rules for public/private bucket access
- [ ] Replace localhost with production domain
- [ ] Update WEBAUTHN_OWNER_EMAIL to actual user system
- [ ] Enable CORS headers in Supabase
- [ ] Set up backups in Supabase
- [ ] Test on multiple devices/browsers
- [ ] Monitor Supabase logs for errors

---

## 📚 Useful Links

- **Supabase Docs**: https://supabase.com/docs
- **Supabase API Ref**: https://supabase.com/docs/reference/javascript/introduction
- **WebAuthn Spec**: https://www.w3.org/TR/webauthn-2/
- **Storage**: https://supabase.com/docs/guides/storage

---

## 💬 Support

If you encounter issues:
1. Check browser console for error messages
2. Check Supabase logs: Dashboard → Logs
3. Verify all configuration values are correct
4. Test with simpler operations first (e.g., create note before uploading image)

---

**Last Updated**: August 2026
**MURANDASI Version**: 2.0 (Cloud Edition)
