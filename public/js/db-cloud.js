/* MURANDASI — Cloud Database API
   
   This module provides helper functions for:
   - Picture CRUD operations
   - Album management
   - Notes storage
   - File uploads to cloud storage
   
   REQUIRES: config.js and Supabase initialized
*/

const DB_OWNER_EMAIL = 'owner@murandasi.local'; // TODO: Replace with actual user email

// ============================================================
// PICTURES / PHOTOS
// ============================================================

async function getPictures(albumId = null) {
  try {
    const db = await initializeSupabase();
    
    let query = db
      .from('pictures')
      .select('*')
      .eq('owner_email', DB_OWNER_EMAIL)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
    
    if (albumId) {
      query = query.eq('album_id', albumId);
    }
    
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (e) {
    console.error('❌ Error fetching pictures:', e);
    return [];
  }
}

async function addPicture(title, description, imageUrl, storagePath, albumId = null) {
  try {
    const db = await initializeSupabase();
    
    const { data, error } = await db
      .from('pictures')
      .insert([{
        title: title || 'Untitled',
        description,
        image_url: imageUrl,
        storage_path: storagePath,
        album_id: albumId,
        owner_email: DB_OWNER_EMAIL,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }])
      .select();
    
    if (error) throw error;
    console.log('✅ Picture added to cloud:', data?.[0]?.id);
    return data?.[0];
  } catch (e) {
    console.error('❌ Error adding picture:', e);
    throw e;
  }
}

async function deletePicture(pictureId, storagePath) {
  try {
    const db = await initializeSupabase();
    
    // Delete from storage
    await db.storage
      .from(SUPABASE_CONFIG.storageBucket)
      .remove([storagePath]);
    
    // Soft delete from database
    await db
      .from('pictures')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', pictureId);
    
    console.log('✅ Picture deleted');
  } catch (e) {
    console.error('❌ Error deleting picture:', e);
    throw e;
  }
}

async function movePicturesToAlbum(pictureIds, albumId) {
  try {
    const db = await initializeSupabase();
    
    const { error } = await db
      .from('pictures')
      .update({ album_id: albumId })
      .in('id', pictureIds);
    
    if (error) throw error;
    console.log('✅ Pictures moved to album');
  } catch (e) {
    console.error('❌ Error moving pictures:', e);
    throw e;
  }
}

// ============================================================
// ALBUMS
// ============================================================

async function getAlbums() {
  try {
    const db = await initializeSupabase();
    
    const { data, error } = await db
      .from('albums')
      .select('*')
      .eq('owner_email', DB_OWNER_EMAIL)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (e) {
    console.error('❌ Error fetching albums:', e);
    return [];
  }
}

async function createAlbum(name, description = '') {
  try {
    const db = await initializeSupabase();
    
    const { data, error } = await db
      .from('albums')
      .insert([{
        name,
        description,
        owner_email: DB_OWNER_EMAIL,
        created_at: new Date().toISOString(),
      }])
      .select();
    
    if (error) throw error;
    console.log('✅ Album created:', data?.[0]?.id);
    return data?.[0];
  } catch (e) {
    console.error('❌ Error creating album:', e);
    throw e;
  }
}

async function deleteAlbum(albumId) {
  try {
    const db = await initializeSupabase();
    
    // Move pictures to null album first (or delete them)
    await db
      .from('pictures')
      .update({ album_id: null })
      .eq('album_id', albumId);
    
    // Soft delete album
    await db
      .from('albums')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', albumId);
    
    console.log('✅ Album deleted');
  } catch (e) {
    console.error('❌ Error deleting album:', e);
    throw e;
  }
}

async function getAlbumWithPictures(albumId) {
  try {
    const db = await initializeSupabase();
    
    // Get album details
    const { data: album, error: albumError } = await db
      .from('albums')
      .select('*')
      .eq('id', albumId)
      .single();
    
    if (albumError) throw albumError;
    
    // Get pictures in album
    const { data: pictures, error: picturesError } = await db
      .from('pictures')
      .select('*')
      .eq('album_id', albumId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
    
    if (picturesError) throw picturesError;
    
    return { album, pictures: pictures || [] };
  } catch (e) {
    console.error('❌ Error fetching album:', e);
    return { album: null, pictures: [] };
  }
}

// ============================================================
// NOTES
// ============================================================

async function getNotes() {
  try {
    const db = await initializeSupabase();
    
    const { data, error } = await db
      .from('notes')
      .select('*')
      .eq('owner_email', DB_OWNER_EMAIL)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (e) {
    console.error('❌ Error fetching notes:', e);
    return [];
  }
}

async function addNote(title, content) {
  try {
    const db = await initializeSupabase();
    
    const { data, error } = await db
      .from('notes')
      .insert([{
        title: title || 'Untitled',
        content,
        owner_email: DB_OWNER_EMAIL,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }])
      .select();
    
    if (error) throw error;
    console.log('✅ Note added');
    return data?.[0];
  } catch (e) {
    console.error('❌ Error adding note:', e);
    throw e;
  }
}

async function updateNote(noteId, title, content) {
  try {
    const db = await initializeSupabase();
    
    const { data, error } = await db
      .from('notes')
      .update({
        title,
        content,
        updated_at: new Date().toISOString(),
      })
      .eq('id', noteId)
      .select();
    
    if (error) throw error;
    console.log('✅ Note updated');
    return data?.[0];
  } catch (e) {
    console.error('❌ Error updating note:', e);
    throw e;
  }
}

async function deleteNote(noteId) {
  try {
    const db = await initializeSupabase();
    
    await db
      .from('notes')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', noteId);
    
    console.log('✅ Note deleted');
  } catch (e) {
    console.error('❌ Error deleting note:', e);
    throw e;
  }
}

// ============================================================
// FILE UPLOADS
// ============================================================

async function uploadFile(file, bucketPath) {
  try {
    const db = await initializeSupabase();
    
    // Upload to storage
    const { data, error } = await db.storage
      .from(SUPABASE_CONFIG.storageBucket)
      .upload(bucketPath, file, {
        cacheControl: '3600',
        upsert: false
      });
    
    if (error) throw error;
    
    // Get public URL
    const { data: { publicUrl } } = db.storage
      .from(SUPABASE_CONFIG.storageBucket)
      .getPublicUrl(bucketPath);
    
    console.log('✅ File uploaded:', publicUrl);
    return publicUrl;
  } catch (e) {
    console.error('❌ Error uploading file:', e);
    throw e;
  }
}

async function deleteFile(storagePath) {
  try {
    const db = await initializeSupabase();
    
    const { error } = await db.storage
      .from(SUPABASE_CONFIG.storageBucket)
      .remove([storagePath]);
    
    if (error) throw error;
    console.log('✅ File deleted');
  } catch (e) {
    console.error('❌ Error deleting file:', e);
    throw e;
  }
}

// ============================================================
// EXPORT
// ============================================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getPictures,
    addPicture,
    deletePicture,
    movePicturesToAlbum,
    getAlbums,
    createAlbum,
    deleteAlbum,
    getAlbumWithPictures,
    getNotes,
    addNote,
    updateNote,
    deleteNote,
    uploadFile,
    deleteFile,
  };
}
