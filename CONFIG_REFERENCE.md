# MURANDASI Configuration Quick Reference

## Where to Find Your Supabase Credentials

### Step 1: Login to Supabase
https://app.supabase.com/

### Step 2: Select Your Project
Click on your MURANDASI project

### Step 3: Go to Settings
Look for the **gear icon** ⚙️ in the left sidebar → Click **Settings**

### Step 4: Navigate to API
In Settings, find and click **"API"** tab

---

## Finding Your Configuration Values

### 🔗 PROJECT URL
**Location**: In the API section, look for **"Project URL"**

**Format**: `https://[project-id].supabase.co`

**Example**: `https://abcdefgh123456.supabase.co`

**Where to paste**: In `public/js/config.js`:
```javascript
url: 'https://YOUR-PROJECT-ID.supabase.co',
```

---

### 🔑 ANON PUBLIC KEY
**Location**: In the API section, under **"Project API keys"**

**Find**: "anon public" (NOT "service_role")

**Format**: Long string starting with `eyJhbGciOiJIUzI1NiIs...`

**Where to paste**: In `public/js/config.js`:
```javascript
anonKey: 'YOUR-ANON-KEY-HERE',
```

---

### 📦 STORAGE BUCKET
**Location**: In left sidebar → Click **"Storage"**

**Action**: Click **"New Bucket"**

**Settings**:
- Name: `photos`
- Access: ✅ Check "Public bucket"

**Where it's used**: In `public/js/config.js`:
```javascript
storageBucket: 'photos',  // Or your bucket name
```

---

## Configuration File Locations

### `public/js/config.js` — Line Numbers
```javascript
Line 11:  url: 'https://YOUR-PROJECT-ID.supabase.co',
Line 14:  anonKey: 'YOUR-ANON-KEY-HERE',
Line 17:  storageBucket: 'photos',
```

### `public/js/webauthn-cloud.js` — Line 11
```javascript
const WEBAUTHN_OWNER_EMAIL = 'owner@murandasi.local';
// Change to your email
```

### `public/js/db-cloud.js` — Line 5
```javascript
const DB_OWNER_EMAIL = 'owner@murandasi.local';
// Change to your email
```

### `public/js/dashboard-cloud.js` — Line 5
```javascript
const DASHBOARD_OWNER_EMAIL = 'owner@murandasi.local';
// Change to your email
```

---

## Visual Guide: Finding API Keys

### In Supabase Dashboard

```
┌─ Supabase Dashboard
│
├─ Top-left: Your project name
│   ↓
│   Click gear icon ⚙️
│   ↓
│   Settings
│       ↓
│       Click "API" tab
│           ↓
│           ┌────────────────────────────┐
│           │ PROJECT URL                │
│           │ (Copy this) ←──────────────┼─ url: '...'
│           │                            │
│           │ PROJECT API KEYS           │
│           │                            │
│           │ anon public                │
│           │ (Copy this) ←──────────────┼─ anonKey: '...'
│           │                            │
│           │ service_role               │
│           │ (NOT this one!)            │
│           └────────────────────────────┘
│
├─ Left sidebar → Storage
│   ↓
│   New Bucket → photos → Public
│       ↓
│       storageBucket: 'photos'
```

---

## Quick Copy-Paste Template

Replace these placeholders in `public/js/config.js`:

```javascript
const SUPABASE_CONFIG = {
  // 1. From Settings → API → "Project URL"
  url: 'https://abcdefgh123456.supabase.co',
  
  // 2. From Settings → API → "anon public" key
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  
  // 3. Storage bucket name (create in Storage section)
  storageBucket: 'photos',
};
```

---

## Email Configuration

Three files need your email address:

```javascript
// 1. webauthn-cloud.js (line 11)
const WEBAUTHN_OWNER_EMAIL = 'your-email@example.com';

// 2. db-cloud.js (line 5)
const DB_OWNER_EMAIL = 'your-email@example.com';

// 3. dashboard-cloud.js (line 5)
const DASHBOARD_OWNER_EMAIL = 'your-email@example.com';
```

Use the same email in all three for consistency.

---

## Verification Checklist

After configuration, verify everything works:

- [ ] Can visit http://localhost:8000
- [ ] Browser console shows "✅ Supabase URL configured"
- [ ] Browser console shows "✅ API Key configured"
- [ ] Browser console shows "✅ Storage bucket configured"
- [ ] Can enter admin code (GateteH1)
- [ ] Can register fingerprint
- [ ] Fingerprint appears in Supabase → webauthn_credentials table
- [ ] Can upload photo
- [ ] Photo appears in Storage bucket
- [ ] Photo metadata appears in pictures table

If any step fails, check:
1. Configuration values are correct
2. Database tables created (run database-setup.sql)
3. Storage bucket is PUBLIC
4. Browser console for error messages

---

## Common Configuration Mistakes

### ❌ Wrong API Key
```javascript
// WRONG - This is service_role (secret)
anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...[service_role]'

// RIGHT - This is anon public
anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...[anon public]'
```

### ❌ Missing http://localhost
Can't access http://localhost:8000 → Use correct port/domain

### ❌ Storage bucket named wrong
```javascript
// WRONG
storageBucket: 'photo'  // Missing 's'

// RIGHT
storageBucket: 'photos'
```

### ❌ Storage bucket is private
```
Settings → Public
(Make sure checkbox is CHECKED)
```

---

## Support

If configuration doesn't work:

1. **Verify all values are correct** (copy-paste from Supabase)
2. **Check browser console** (F12 → Console tab)
3. **Check Supabase logs** (Dashboard → Logs)
4. **Restart server** (`npm start` or `http-server`)
5. **Clear browser cache** (Ctrl+Shift+Delete)

---

## Next Steps

1. ✅ Get configuration values from Supabase
2. ✅ Paste into `public/js/config.js`
3. ✅ Set email addresses in three JS files
4. ✅ Run `npm start`
5. ✅ Test at http://localhost:8000

**For detailed setup**: See `CLOUD_SETUP_GUIDE.md`

---

**Last Updated**: August 2026
**Version**: 2.0
