/* MURANDASI — Modern Gallery (Pictures Module)
   
   Features:
   - Album/Collection switching
   - Modern responsive grid layout
   - Fullscreen lightbox with navigation
   - Drag-and-drop file upload with progress
   - Real-time cloud sync
   
   REQUIRES: config.js, db-cloud.js
*/

let currentAlbum = null;
let allPictures = [];
let albums = [];
let lightboxState = {
  isOpen: false,
  currentIndex: 0,
  pictures: []
};

// ============================================================
// INIT: Load initial data
// ============================================================
async function initializeGallery() {
  console.log('📸 Initializing Modern Gallery...');
  
  try {
    await initializeSupabase();
    
    // Load albums
    albums = await getAlbums();
    console.log('📂 Albums loaded:', albums.length);
    
    // Load all pictures
    allPictures = await getPictures();
    console.log('🖼️ Pictures loaded:', allPictures.length);
    
    // Render UI
    renderAlbumTabs();
    renderGalleryGrid(allPictures);
    setupDragDrop();
    
    console.log('✅ Gallery initialized');
  } catch (e) {
    console.error('❌ Gallery init failed:', e);
    showError('Failed to load gallery');
  }
}

// ============================================================
// ALBUM TABS / NAVIGATION
// ============================================================
function renderAlbumTabs() {
  const tabsContainer = document.getElementById('albumTabs');
  if (!tabsContainer) return;
  
  let html = `
    <div class="gallery-tab active" data-album-id="all">
      <div class="gallery-tab-inner">
        <span class="gallery-tab-icon">📷</span>
        <span class="gallery-tab-label">All Photos</span>
        <span class="gallery-tab-count">${allPictures.length}</span>
      </div>
    </div>
  `;
  
  albums.forEach(album => {
    const count = allPictures.filter(p => p.album_id === album.id).length;
    html += `
      <div class="gallery-tab" data-album-id="${album.id}">
        <div class="gallery-tab-inner">
          <span class="gallery-tab-icon">📁</span>
          <span class="gallery-tab-label">${escapeHtml(album.name)}</span>
          <span class="gallery-tab-count">${count}</span>
        </div>
      </div>
    `;
  });
  
  tabsContainer.innerHTML = html;
  
  // Attach click handlers
  document.querySelectorAll('.gallery-tab').forEach(tab => {
    tab.addEventListener('click', () => switchAlbum(tab.dataset.albumId));
  });
}

function switchAlbum(albumId) {
  currentAlbum = albumId === 'all' ? null : albumId;
  
  // Update active tab
  document.querySelectorAll('.gallery-tab').forEach(t => t.classList.remove('active'));
  document.querySelector(`[data-album-id="${albumId}"]`)?.classList.add('active');
  
  // Filter and render pictures
  const filtered = currentAlbum
    ? allPictures.filter(p => p.album_id === currentAlbum)
    : allPictures;
  
  renderGalleryGrid(filtered);
}

// ============================================================
// GALLERY GRID
// ============================================================
function renderGalleryGrid(pictures) {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  
  if (pictures.length === 0) {
    grid.innerHTML = `
      <div class="gallery-empty">
        <div class="gallery-empty-icon">📸</div>
        <div class="gallery-empty-title">No photos yet</div>
        <div class="gallery-empty-text">Drag photos here or click the upload button</div>
      </div>
    `;
    return;
  }
  
  let html = '';
  
  pictures.forEach((pic, index) => {
    const dateStr = new Date(pic.created_at).toLocaleDateString();
    
    html += `
      <div class="gallery-card" data-picture-id="${pic.id}" data-picture-index="${index}">
        <div class="gallery-card-image">
          <img 
            src="${escapeHtml(pic.image_url)}" 
            alt="${escapeHtml(pic.title || 'Photo')}"
            loading="lazy"
            onerror="this.style.display='none'"
          />
          <div class="gallery-card-overlay">
            <button class="gallery-card-btn" onclick="openLightbox(${index})">
              <span>👁️</span>
            </button>
          </div>
        </div>
        <div class="gallery-card-info">
          <div class="gallery-card-title">${escapeHtml(pic.title || 'Untitled')}</div>
          <div class="gallery-card-date">${dateStr}</div>
        </div>
      </div>
    `;
  });
  
  grid.innerHTML = html;
  lightboxState.pictures = pictures;
}

// ============================================================
// FULLSCREEN LIGHTBOX
// ============================================================
function openLightbox(index) {
  lightboxState.currentIndex = index;
  lightboxState.isOpen = true;
  
  const lightbox = document.getElementById('galleryLightbox');
  const pic = lightboxState.pictures[index];
  
  if (!pic) return;
  
  // Update image
  document.getElementById('lightboxImage').src = pic.image_url;
  document.getElementById('lightboxImage').alt = pic.title || 'Photo';
  
  // Update info
  document.getElementById('lightboxTitle').textContent = pic.title || 'Untitled';
  document.getElementById('lightboxDate').textContent = new Date(pic.created_at).toLocaleString();
  document.getElementById('lightboxDescription').textContent = pic.description || '(No description)';
  
  // Update counter
  document.getElementById('lightboxCounter').textContent = 
    `${index + 1} / ${lightboxState.pictures.length}`;
  
  // Store current ID for delete/edit
  document.getElementById('lightboxImage').dataset.pictureId = pic.id;
  
  // Show lightbox
  lightbox.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('galleryLightbox').style.display = 'none';
  document.body.style.overflow = 'auto';
  lightboxState.isOpen = false;
}

function showPreviousPhoto() {
  if (lightboxState.currentIndex > 0) {
    openLightbox(lightboxState.currentIndex - 1);
  }
}

function showNextPhoto() {
  if (lightboxState.currentIndex < lightboxState.pictures.length - 1) {
    openLightbox(lightboxState.currentIndex + 1);
  }
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
  if (!lightboxState.isOpen) return;
  
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPreviousPhoto();
  if (e.key === 'ArrowRight') showNextPhoto();
});

// ============================================================
// DRAG & DROP UPLOAD
// ============================================================
function setupDragDrop() {
  const dropZone = document.getElementById('galleryDropZone');
  const uploadInput = document.getElementById('galleryUploadInput');
  
  if (!dropZone || !uploadInput) return;
  
  // Drag over
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
  });
  
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('dragover');
  });
  
  // Drop
  dropZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length === 0) {
      showError('Please drop image files');
      return;
    }
    
    await uploadMultipleFiles(files);
  });
  
  // Click to upload
  uploadInput.addEventListener('change', async () => {
    const files = Array.from(uploadInput.files);
    if (files.length > 0) {
      await uploadMultipleFiles(files);
    }
    uploadInput.value = ''; // Reset
  });
}

// ============================================================
// UPLOAD HANDLER
// ============================================================
async function uploadMultipleFiles(files) {
  const uploadManager = document.getElementById('uploadManager');
  if (!uploadManager) return;
  
  uploadManager.style.display = 'block';
  
  const uploadContainer = document.getElementById('uploadList');
  uploadContainer.innerHTML = '';
  
  let successCount = 0;
  
  for (const file of files) {
    const uploadId = 'upload-' + Date.now() + Math.random();
    
    // Create upload item
    const item = document.createElement('div');
    item.className = 'upload-item';
    item.id = uploadId;
    item.innerHTML = `
      <div class="upload-filename">${escapeHtml(file.name)}</div>
      <div class="upload-progress">
        <div class="upload-progress-bar" style="width: 0%"></div>
      </div>
      <div class="upload-status">Uploading...</div>
    `;
    uploadContainer.appendChild(item);
    
    try {
      // Upload file
      const storagePath = `albums/${currentAlbum || 'general'}/${Date.now()}-${file.name}`;
      const publicUrl = await uploadFile(file, storagePath);
      
      // Add to database
      await addPicture(
        file.name.replace(/\.[^.]+$/, ''),
        '',
        publicUrl,
        storagePath,
        currentAlbum
      );
      
      // Update UI
      document.querySelector(`#${uploadId} .upload-progress-bar`).style.width = '100%';
      document.querySelector(`#${uploadId} .upload-status`).textContent = '✅ Done';
      successCount++;
    } catch (e) {
      console.error('Upload failed:', e);
      document.querySelector(`#${uploadId} .upload-status`).textContent = '❌ Failed';
    }
  }
  
  // Refresh gallery
  setTimeout(async () => {
    allPictures = await getPictures();
    renderAlbumTabs();
    switchAlbum(currentAlbum || 'all');
    uploadManager.style.display = 'none';
  }, 1000);
}

// ============================================================
// DELETE PICTURE
// ============================================================
async function deleteLightboxPhoto() {
  const pictureId = document.getElementById('lightboxImage').dataset.pictureId;
  const pic = lightboxState.pictures.find(p => p.id === pictureId);
  
  if (!pic || !confirm('Delete this photo? This cannot be undone.')) {
    return;
  }
  
  try {
    await deletePicture(pictureId, pic.storage_path);
    
    // Refresh gallery
    allPictures = await getPictures();
    renderAlbumTabs();
    
    // Move to next photo or close
    if (lightboxState.currentIndex < lightboxState.pictures.length - 1) {
      showNextPhoto();
    } else if (lightboxState.currentIndex > 0) {
      showPreviousPhoto();
    } else {
      closeLightbox();
    }
    
    // Re-render grid
    const filtered = currentAlbum
      ? allPictures.filter(p => p.album_id === currentAlbum)
      : allPictures;
    renderGalleryGrid(filtered);
    
  } catch (e) {
    showError('Failed to delete photo');
  }
}

// ============================================================
// HELPER FUNCTIONS
// ============================================================
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showError(message) {
  const errorEl = document.getElementById('galleryError');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
    setTimeout(() => {
      errorEl.style.display = 'none';
    }, 3000);
  }
}

// ============================================================
// PAGE LOAD
// ============================================================
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeGallery);
} else {
  initializeGallery();
}
