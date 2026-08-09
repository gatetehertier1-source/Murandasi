# MURANDASI — Cloud Edition 2.0

A cross-device personal vault for **photos**, **notes**, and **files** — protected by admin code + fingerprint, synced everywhere via cloud.

**What's New:**  
✅ Cloud sync across devices  
✅ Modern gallery with lightbox  
✅ Cross-device fingerprint enrollment  
✅ Real-time data sync  
✅ No more local-only storage  

---

## ⚡ Quick Start

### 1. Setup Supabase (5 minutes)
```
1. Go to https://app.supabase.com/ → Create project
2. Get your Project URL & Anon Key
3. Open public/js/config.js → Fill in your credentials
4. Copy database-setup.sql → Paste in Supabase SQL Editor → Run
5. Create storage bucket named "photos" → Set Public
```

**Detailed guide:** See `CLOUD_SETUP_GUIDE.md` ⭐

### 2. Run Locally
```bash
npm start
# or
http-server ./public -p 8000
```

### 3. Test
- Open `http://localhost:8000`
- Enter code: **GateteH1**
- Register fingerprint
- Upload photo to see cloud sync
- Open on different device/browser → Same data appears!

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| **CLOUD_SETUP_GUIDE.md** | 🚀 Step-by-step cloud setup |
| **IMPLEMENTATION_SUMMARY.md** | 📋 Technical overview |
| **API_REFERENCE.js** | 💻 All functions + examples |
| **database-setup.sql** | 🗄️ Database schema |

---

## 🎨 Key Features

### Modern Gallery
- Responsive grid (2-6 columns)
- Album organization
- Fullscreen lightbox with navigation
- Drag-and-drop upload with progress bars
- Keyboard shortcuts (arrows, ESC)

### Multi-Device Sync
- Fingerprints enrolled in cloud (not just local)
- Photos appear everywhere instantly
- Notes auto-sync
- Real-time dashboard updates

### Secure Authentication
- Admin code (like master password)
- Fingerprint/Face recognition (WebAuthn)
- Never prompts to re-enroll on enrolled devices
- Cross-device fingerprint detection

---

## 🏗️ How It Works

```
Browser (Vanilla JS)
    ↓
config.js (Supabase CDN loader)
    ↓
Supabase Cloud
├─ PostgreSQL Database (photos, albums, notes, fingerprints)
└─ Object Storage (photo files)
```

All data syncs automatically across devices. Upload a photo on Device A → Appears instantly on Device B.

---

## 🔧 Technology

- **Frontend**: Vanilla JavaScript (no frameworks)
- **Database**: PostgreSQL (Supabase)
- **Storage**: Object Storage (Supabase)
- **Auth**: WebAuthn + Device Fingerprints
- **Deployment**: Static hosting + Supabase backend

---

## 📱 Responsive

| Device | Layout | Columns |
|--------|--------|---------|
| Mobile | Optimized | 2 |
| Tablet | Medium | 3-4 |
| Desktop | Full width | 5-6 |

---

## 🔒 Security

✅ Supabase Anon Key (safe for browser)  
⚙️ RLS policies available (see database-setup.sql)  
🔐 Data encrypted in transit (HTTPS)  
📍 Data stored on Supabase infrastructure  

**Enable RLS for production** (see CLOUD_SETUP_GUIDE.md)

---

## 🆚 Before vs After

| Aspect | v1.0 (Local) | v2.0 (Cloud) |
|--------|---------|----------|
| Data Storage | Browser only | Cloud ☁️ |
| Multi-Device | ❌ | ✅ |
| Fingerprint | Local | Cloud ☁️ |
| Photos | Basic | Modern gallery ✨ |
| Upload | Click | Drag-drop 🎉 |
| Backups | Manual | Automatic ☁️ |

---

## 📖 First-Time Setup

1. **Create Supabase account** (https://app.supabase.com)
2. **Configure API keys** in `public/js/config.js`
3. **Create database** using `database-setup.sql`
4. **Create storage bucket** named "photos"
5. **Open site** and test!

**Full walkthrough:** CLOUD_SETUP_GUIDE.md

---

## 🆘 Troubleshooting

**Can't upload photos?**  
→ Check storage bucket is PUBLIC in Supabase

**Fingerprint not recognized?**  
→ First device: Must complete Settings → Register

**Data not syncing?**  
→ Check browser console (F12) for errors

**"Supabase not initialized"?**  
→ Make sure config.js is loaded FIRST

**See CLOUD_SETUP_GUIDE.md** for full troubleshooting

---

## 🚀 Deploy to Production

### Self-Hosted (Recommended)
1. Use your own domain
2. Keep Supabase project under your account
3. Deploy to: Netlify, Vercel, GitHub Pages, etc.
4. Data stays private

### Enable Security
1. Enable RLS policies (templates included)
2. Set up proper authentication
3. Monitor Supabase logs
4. Regular backups

---

## 📂 New Files Added

```
config.js .................. Supabase config ⭐
webauthn-cloud.js .......... Fingerprints + cloud
db-cloud.js ................ Database API
gallery.js ................. Gallery logic
dashboard-cloud.js ......... Dashboard sync
notes-cloud.js ............. Notes sync
gallery.html ............... Modern gallery page
gallery.css ................ Gallery styles
database-setup.sql ......... Database schema
CLOUD_SETUP_GUIDE.md ....... Setup guide
IMPLEMENTATION_SUMMARY.md .. Tech details
API_REFERENCE.js ........... Function reference
```

---

## 💡 Learning

This project teaches:
- Full-stack web development
- Cloud database integration
- WebAuthn authentication
- Responsive design
- Real-time data sync
- File storage

---

## 🎓 What to Read First

1. **Just want to use it?** → Start with CLOUD_SETUP_GUIDE.md
2. **Want to understand code?** → Read IMPLEMENTATION_SUMMARY.md
3. **Want function reference?** → Check API_REFERENCE.js
4. **Want database schema?** → See database-setup.sql

---

## ❓ FAQ

**Q: Is my data safe?**  
A: Yes. Stored on Supabase infrastructure. Enable RLS for extra security.

**Q: Can others access my data?**  
A: No. Only you have the admin code + fingerprint. RLS prevents unauthorized access.

**Q: What if Supabase goes down?**  
A: Your browser has offline fallback (IndexedDB). Data syncs when back online.

**Q: Can I export my data?**  
A: Yes. Access all data via Supabase dashboard or export tools.

**Q: Can I self-host?**  
A: Yes. MURANDASI runs anywhere with static hosting + Supabase backend.

---

## 🗺️ How it's organized

- **Pictures** — tap **+**, pick an image, write a title/note on the slip
  that appears, then file it.
- **Files & Folders** — tap **+**, choose "Add a file" or "Add a folder",
  pick from your file explorer, write a title/note, then file it.
- **Notes** — tap **+** and write directly, no file picker needed.

Everything is shown as a filed "slip," and each drawer has its own page.

## Where your data lives

Everything (pictures, files, folder contents, notes) is stored **only in
this browser, on this device**, using IndexedDB. There is no server and
nothing is uploaded anywhere. That also means:

- Data won't show up on another device or browser.
- Clearing your browser's site data / cache for this page will erase it.
- There's no automatic backup — consider occasionally downloading anything
  important from the file view.

## Honest security notes

- The admin code (`GateteH1`) is stored in plain text in `js/auth.js` and
  is readable by anyone who views the page source or opens dev tools. It
  keeps out casual snooping on a shared device, but it is **not**
  cryptographic security. To change it, edit `ADMIN_CODE` in `js/auth.js`.
- The fingerprint step uses your device's real platform biometric via the
  WebAuthn API, checked locally by your OS/browser — it's a genuine second
  factor tied to the physical device, not just another password. But since
  there's no server to verify a signature against, it's best thought of as
  "this device, unlocked by you," not bank-grade authentication.
- Anyone with physical access to an already-unlocked browser tab, or who
  can read the site's files directly, can bypass the gate. Treat this as a
  tidy personal organizer with a lock on the door, not a vault for highly
  sensitive secrets.

## File map

```
murandasi/
├── index.html      admin code entry
├── verify.html      fingerprint check
├── dashboard.html    the three drawers
├── pictures.html
├── files.html
├── notes.html
├── settings.html     register/remove fingerprint
├── css/style.css
└── js/
    ├── auth.js        session guard + code
    ├── webauthn.js     fingerprint register/verify
    └── db.js         IndexedDB storage
```
