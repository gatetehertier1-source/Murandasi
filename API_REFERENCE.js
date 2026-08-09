/* ============================================================
   MURANDASI Cloud API Reference
   
   Quick reference for all cloud database functions
   ============================================================ */

// ============================================================
// CONFIGURATION
// ============================================================

// Must set before using any cloud functions:
const SUPABASE_CONFIG = {
  url: 'https://YOUR-PROJECT-ID.supabase.co',
  anonKey: 'YOUR-ANON-KEY-HERE',
  storageBucket: 'photos',
};

// Initialize Supabase (called automatically by functions)
await initializeSupabase();


// ============================================================
// WEBAUTHN / FINGERPRINTS
// ============================================================

// Check if fingerprint is enrolled in cloud
const enrolled = await hasEnrolledFingerprints();
// Returns: boolean

// Get all enrolled credentials for owner
const credentials = await checkCloudCredentials();
// Returns: [{ credential_id, device_name, created_at }, ...]

// Register new fingerprint (saves to cloud + local)
const credentialId = await registerFingerprint();
// Returns: base64url credential ID
// Throws: Error if registration fails
// Side effect: Saves to webauthn_credentials table

// Verify fingerprint (uses local credential)
const verified = await verifyFingerprint();
// Returns: true if verified
// Throws: Error if verification fails
// Side effect: Updates last_verified timestamp in cloud

// Update last verification time in cloud
await updateLastVerified(credentialId);
// Side effect: Updates last_verified timestamp

// Clear fingerprint from local storage
clearFingerprint();
// Side effect: Removes from localStorage


// ============================================================
// PICTURES / PHOTOS
// ============================================================

// Get all pictures for owner
const allPictures = await getPictures();
// Returns: [{ id, title, image_url, album_id, created_at }, ...]

// Get pictures in specific album
const albumPictures = await getPictures(albumId);
// Params: albumId (uuid string)
// Returns: Pictures array filtered by album

// Add new picture
const picture = await addPicture(
  title,           // string: photo title
  description,     // string: optional description
  imageUrl,        // string: public URL from storage
  storagePath,     // string: path in storage bucket
  albumId          // uuid: optional album reference
);
// Returns: { id, title, image_url, created_at, ... }
// Throws: Error if insert fails

// Delete picture (removes file + metadata)
await deletePicture(pictureId, storagePath);
// Params: 
//   pictureId - uuid of picture
//   storagePath - storage path to delete
// Side effects: 
//   - Deletes file from storage bucket
//   - Soft-deletes row from pictures table

// Move pictures to album
await movePicturesToAlbum(pictureIds, albumId);
// Params:
//   pictureIds - array of picture UUIDs
//   albumId - target album UUID
// Side effect: Updates album_id for pictures


// ============================================================
// ALBUMS
// ============================================================

// Get all albums for owner
const albums = await getAlbums();
// Returns: [{ id, name, description, created_at }, ...]

// Create new album
const album = await createAlbum(name, description);
// Params:
//   name - string: album name (required)
//   description - string: optional description
// Returns: { id, name, created_at, ... }

// Delete album (moves pictures to null)
await deleteAlbum(albumId);
// Params: albumId - uuid string
// Side effect: 
//   - Sets album_id=null for all pictures in album
//   - Soft-deletes album row

// Get album with all pictures
const { album, pictures } = await getAlbumWithPictures(albumId);
// Params: albumId - uuid string
// Returns: 
// {
//   album: { id, name, description, ... },
//   pictures: [{ id, title, image_url, ... }, ...]
// }


// ============================================================
// NOTES
// ============================================================

// Get all notes for owner
const notes = await getNotes();
// Returns: [{ id, title, content, created_at }, ...]

// Create new note
const note = await addNote(title, content);
// Params:
//   title - string: note title
//   content - string: note text
// Returns: { id, title, content, created_at, ... }

// Update existing note
const updated = await updateNote(noteId, title, content);
// Params:
//   noteId - uuid string
//   title - string: new title
//   content - string: new content
// Returns: { id, title, content, updated_at, ... }

// Delete note
await deleteNote(noteId);
// Params: noteId - uuid string
// Side effect: Soft-deletes row (sets deleted_at)


// ============================================================
// FILE UPLOAD
// ============================================================

// Upload file to storage bucket
const publicUrl = await uploadFile(file, bucketPath);
// Params:
//   file - File object from <input> or drag-drop
//   bucketPath - string: path in bucket (e.g. 'albums/123/photo.jpg')
// Returns: string - public URL to access file
// Example URL: https://[project].supabase.co/storage/v1/object/public/photos/...
// Throws: Error if upload fails

// Delete file from storage
await deleteFile(storagePath);
// Params: storagePath - string: path in bucket
// Side effect: Removes file from storage
// Note: Call this before deletePicture()


// ============================================================
// ERROR HANDLING
// ============================================================

try {
  const picture = await addPicture(title, desc, url, path, albumId);
  console.log('✅ Picture added:', picture.id);
} catch (error) {
  console.error('❌ Failed to add picture:', error.message);
  // Common errors:
  // - "No internet connection"
  // - "Supabase credentials not set"
  // - "Storage bucket full"
  // - "File too large"
}

// All functions log to console:
// console.log('✅ Success message');
// console.error('❌ Error message');


// ============================================================
// REAL-TIME SYNC EXAMPLES
// ============================================================

// Auto-refresh gallery every 30 seconds
setInterval(async () => {
  const pictures = await getPictures();
  renderGalleryGrid(pictures);
}, 30000);

// Listen for file drop and upload
document.addEventListener('drop', async (e) => {
  const files = e.dataTransfer.files;
  for (const file of files) {
    const url = await uploadFile(file, `photos/${Date.now()}-${file.name}`);
    await addPicture(file.name, '', url, `photos/${...}`, currentAlbumId);
  }
  refreshGallery();
});

// Auto-save notes
let saveTimeout;
noteContent.addEventListener('input', () => {
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    updateNote(currentNoteId, title, content);
  }, 2000);
});


// ============================================================
// PAGINATION (FUTURE)
// ============================================================

// When large datasets are needed, implement pagination:
async function getPicturesPage(albumId, page = 1, limit = 20) {
  const db = await initializeSupabase();
  const start = (page - 1) * limit;
  const end = start + limit;
  
  const { data, error, count } = await db
    .from('pictures')
    .select('*', { count: 'exact' })
    .eq('owner_email', DB_OWNER_EMAIL)
    .eq('album_id', albumId)
    .order('created_at', { ascending: false })
    .range(start, end);
  
  return {
    pictures: data || [],
    total: count,
    pages: Math.ceil(count / limit)
  };
}


// ============================================================
// DIRECT SUPABASE ACCESS (Advanced)
// ============================================================

// If you need custom queries:
const db = await initializeSupabase();

// Custom select
const { data } = await db
  .from('pictures')
  .select('title, created_at')
  .eq('owner_email', DB_OWNER_EMAIL)
  .order('created_at', { ascending: false })
  .limit(10);

// Custom update
const { data, error } = await db
  .from('pictures')
  .update({ title: 'New Title' })
  .eq('id', pictureId);

// Raw count
const { count } = await db
  .from('pictures')
  .select('*', { count: 'exact', head: true })
  .eq('owner_email', DB_OWNER_EMAIL);


// ============================================================
// COMMON PATTERNS
// ============================================================

// Pattern 1: Upload and store photo with metadata
async function uploadPhotoWithMetadata(file, albumName) {
  try {
    // 1. Upload file
    const path = `albums/${albumName}/${Date.now()}-${file.name}`;
    const url = await uploadFile(file, path);
    
    // 2. Get dimensions (optional)
    const img = new Image();
    img.src = url;
    await new Promise(r => img.onload = r);
    
    // 3. Save metadata
    const photo = await addPicture(
      file.name.replace(/\.[^.]+$/, ''),
      '',
      url,
      path,
      albumId
    );
    
    return photo;
  } catch (e) {
    console.error('Upload failed:', e);
    throw e;
  }
}

// Pattern 2: Sync across multiple devices
async function syncGalleryInRealTime() {
  const initial = await getPictures();
  renderGallery(initial);
  
  // Poll every 30 seconds
  setInterval(async () => {
    const updated = await getPictures();
    if (updated.length !== initial.length) {
      renderGallery(updated);
    }
  }, 30000);
  
  // Better: Use Supabase real-time (advanced)
  // const channel = db.channel('pictures')
  //   .on('postgres_changes', 
  //     { event: '*', schema: 'public', table: 'pictures' },
  //     payload => renderGallery()
  //   )
  //   .subscribe();
}

// Pattern 3: Batch operations
async function deleteAlbumAndAllPhotos(albumId) {
  const { pictures } = await getAlbumWithPictures(albumId);
  
  // Delete all files
  for (const pic of pictures) {
    await deleteFile(pic.storage_path);
  }
  
  // Delete album (will cascade delete pictures)
  await deleteAlbum(albumId);
}


// ============================================================
// TYPESCRIPT TYPES (Reference)
// ============================================================

/*
interface Picture {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  storage_path: string;
  album_id: string | null;
  owner_email: string;
  width: number | null;
  height: number | null;
  file_size: number | null;
  mime_type: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface Album {
  id: string;
  name: string;
  owner_email: string;
  description: string | null;
  thumbnail_url: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface Note {
  id: string;
  title: string;
  content: string | null;
  owner_email: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

interface WebAuthNCredential {
  id: string;
  credential_id: string;
  public_key: string;
  owner_email: string;
  device_name: string | null;
  created_at: string;
  last_verified: string | null;
  deleted_at: string | null;
}
*/


// ============================================================
// DEBUGGING
// ============================================================

// Enable detailed logging
function debugCloudSync() {
  const originalLog = console.log;
  console.log = (...args) => {
    originalLog(`[${new Date().toISOString()}]`, ...args);
  };
  
  // Log all API calls
  window.addEventListener('error', (e) => {
    console.error('⚠️ Error caught:', e.error);
  });
}

// Check connection
async function testConnection() {
  try {
    const creds = await checkCloudCredentials();
    console.log('✅ Connected to cloud:', creds.length, 'credentials');
    return true;
  } catch (e) {
    console.error('❌ Connection failed:', e);
    return false;
  }
}

debugCloudSync();
testConnection();


// ============================================================
// END API REFERENCE
// ============================================================
