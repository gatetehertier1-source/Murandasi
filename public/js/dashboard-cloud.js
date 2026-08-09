/* MURANDASI — Dashboard (Cloud-Synced)
   
   This module:
   - Fetches album & media counts from cloud
   - Displays summary cards
   - Syncs in real-time across devices
   
   REQUIRES: config.js, db-cloud.js
*/

const DASHBOARD_OWNER_EMAIL = 'owner@murandasi.local'; // TODO: Replace with actual user email

let dashboardData = {
  pictures: 0,
  albums: 0,
  notes: 0,
  files: 0,
  albums_list: []
};

// ============================================================
// FETCH CLOUD DATA
// ============================================================
async function fetchDashboardData() {
  console.log('📊 Fetching dashboard data from cloud...');
  
  try {
    await initializeSupabase();
    
    // Fetch pictures
    const pictures = await getPictures();
    dashboardData.pictures = pictures.length;
    
    // Fetch albums
    const albums = await getAlbums();
    dashboardData.albums = albums.length;
    dashboardData.albums_list = albums;
    
    // Fetch notes
    const notes = await getNotes();
    dashboardData.notes = notes.length;
    
    console.log('✅ Dashboard data loaded:', dashboardData);
    renderDashboard();
  } catch (e) {
    console.error('❌ Error loading dashboard:', e);
    showDashboardError('Failed to load data from cloud');
  }
}

// ============================================================
// RENDER DASHBOARD
// ============================================================
function renderDashboard() {
  const drawersGrid = document.getElementById('drawersGrid');
  if (!drawersGrid) return;
  
  let html = `
    <!-- Gallery -->
    <a href="gallery.html" class="drawer">
      <span class="drawer-tag">📸</span>
      <div class="drawer-name">Gallery</div>
      <div class="drawer-count">${dashboardData.pictures} photos</div>
    </a>
    
    <!-- Notes -->
    <a href="notes.html" class="drawer">
      <span class="drawer-tag">📝</span>
      <div class="drawer-name">Notes</div>
      <div class="drawer-count">${dashboardData.notes} notes</div>
    </a>
    
    <!-- Files -->
    <a href="files.html" class="drawer">
      <span class="drawer-tag">📁</span>
      <div class="drawer-name">Files</div>
      <div class="drawer-count">Cloud synced</div>
    </a>
    
    <!-- Settings -->
    <a href="settings.html" class="drawer">
      <span class="drawer-tag">⚙️</span>
      <div class="drawer-name">Settings</div>
      <div class="drawer-count">Fingerprint & Security</div>
    </a>
  `;
  
  // Add album shortcuts if available
  if (dashboardData.albums_list.length > 0) {
    html += '<div class="dashboard-divider" style="grid-column: 1/-1; margin: 20px 0;"></div>';
    html += '<h3 style="grid-column: 1/-1; font-family: var(--font-display); font-size: 18px; color: var(--brass-bright);">Albums</h3>';
    
    dashboardData.albums_list.forEach(album => {
      const pictureCount = dashboardData.pictures; // Simplified for demo
      html += `
        <a href="gallery.html?album=${album.id}" class="drawer album-shortcut">
          <span class="drawer-tag">📂</span>
          <div class="drawer-name">${escapeHtml(album.name)}</div>
          <div class="drawer-count">Quick access</div>
        </a>
      `;
    });
  }
  
  drawersGrid.innerHTML = html;
}

// ============================================================
// ERROR HANDLING
// ============================================================
function showDashboardError(message) {
  const errorEl = document.getElementById('dashboardError');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

// ============================================================
// REAL-TIME SYNC (Optional: Refresh every 30 seconds)
// ============================================================
function startAutoSync() {
  // Initial load
  fetchDashboardData();
  
  // Refresh every 30 seconds
  setInterval(() => {
    console.log('🔄 Auto-syncing dashboard...');
    fetchDashboardData();
  }, 30000);
}

// ============================================================
// PAGE LOAD
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
  
  startAutoSync();
});

// ============================================================
// EXPORT
// ============================================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { fetchDashboardData, renderDashboard };
}
