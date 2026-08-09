/* MURANDASI — Notes Module (Cloud-Synced)
   
   Features:
   - Create, edit, delete notes
   - Cloud sync across all devices
   - Real-time updates
   
   REQUIRES: config.js, db-cloud.js
*/

let allNotes = [];
let currentNoteId = null;
let isEditing = false;

// ============================================================
// INIT
// ============================================================
async function initializeNotes() {
  console.log('📝 Initializing Notes Module...');
  
  try {
    await initializeSupabase();
    
    // Load notes from cloud
    allNotes = await getNotes();
    console.log('✅ Notes loaded:', allNotes.length);
    
    renderNotesList();
    setupEventListeners();
    
  } catch (e) {
    console.error('❌ Failed to initialize notes:', e);
    showNotesError('Failed to load notes');
  }
}

// ============================================================
// RENDER NOTES LIST
// ============================================================
function renderNotesList() {
  const notesList = document.getElementById('notesList');
  if (!notesList) return;
  
  if (allNotes.length === 0) {
    notesList.innerHTML = `
      <div class="notes-empty">
        <div class="notes-empty-icon">📝</div>
        <div class="notes-empty-title">No notes yet</div>
        <div class="notes-empty-text">Create a new note to get started</div>
      </div>
    `;
    return;
  }
  
  let html = '';
  
  allNotes.forEach(note => {
    const dateStr = new Date(note.created_at).toLocaleDateString();
    const preview = note.content?.substring(0, 60) || '(No content)';
    
    html += `
      <div class="note-item" data-note-id="${note.id}" onclick="selectNote('${note.id}')">
        <div class="note-item-title">${escapeHtml(note.title || 'Untitled')}</div>
        <div class="note-item-preview">${escapeHtml(preview)}</div>
        <div class="note-item-date">${dateStr}</div>
      </div>
    `;
  });
  
  notesList.innerHTML = html;
}

// ============================================================
// SELECT NOTE
// ============================================================
function selectNote(noteId) {
  currentNoteId = noteId;
  const note = allNotes.find(n => n.id === noteId);
  
  if (!note) return;
  
  // Update active state
  document.querySelectorAll('.note-item').forEach(el => {
    el.classList.remove('active');
  });
  document.querySelector(`[data-note-id="${noteId}"]`)?.classList.add('active');
  
  // Show note content
  const editorTitle = document.getElementById('noteEditorTitle');
  const editorContent = document.getElementById('noteEditorContent');
  const editorDate = document.getElementById('noteEditorDate');
  
  if (editorTitle) editorTitle.value = note.title || '';
  if (editorContent) editorContent.value = note.content || '';
  if (editorDate) {
    editorDate.textContent = `Edited ${new Date(note.updated_at).toLocaleString()}`;
  }
  
  isEditing = true;
  updateButtonStates();
}

// ============================================================
// CREATE NEW NOTE
// ============================================================
async function createNewNote() {
  const title = prompt('Enter note title:');
  if (!title) return;
  
  try {
    const newNote = await addNote(title, '');
    allNotes.unshift(newNote);
    
    renderNotesList();
    selectNote(newNote.id);
    
    console.log('✅ New note created');
  } catch (e) {
    showNotesError('Failed to create note');
  }
}

// ============================================================
// SAVE NOTE
// ============================================================
async function saveCurrentNote() {
  if (!currentNoteId) return;
  
  const editorTitle = document.getElementById('noteEditorTitle');
  const editorContent = document.getElementById('noteEditorContent');
  
  if (!editorTitle || !editorContent) return;
  
  const title = editorTitle.value.trim() || 'Untitled';
  const content = editorContent.value;
  
  try {
    await updateNote(currentNoteId, title, content);
    
    // Update local state
    const noteIndex = allNotes.findIndex(n => n.id === currentNoteId);
    if (noteIndex >= 0) {
      allNotes[noteIndex] = {
        ...allNotes[noteIndex],
        title,
        content,
        updated_at: new Date().toISOString()
      };
    }
    
    renderNotesList();
    selectNote(currentNoteId);
    
    showNotesSuccess('Note saved to cloud');
  } catch (e) {
    showNotesError('Failed to save note');
  }
}

// ============================================================
// DELETE NOTE
// ============================================================
async function deleteCurrentNote() {
  if (!currentNoteId) return;
  
  if (!confirm('Delete this note? This cannot be undone.')) {
    return;
  }
  
  try {
    await deleteNote(currentNoteId);
    
    // Update local state
    allNotes = allNotes.filter(n => n.id !== currentNoteId);
    currentNoteId = null;
    isEditing = false;
    
    renderNotesList();
    clearEditor();
    updateButtonStates();
    
    showNotesSuccess('Note deleted');
  } catch (e) {
    showNotesError('Failed to delete note');
  }
}

// ============================================================
// CLEAR EDITOR
// ============================================================
function clearEditor() {
  const editorTitle = document.getElementById('noteEditorTitle');
  const editorContent = document.getElementById('noteEditorContent');
  const editorDate = document.getElementById('noteEditorDate');
  
  if (editorTitle) editorTitle.value = '';
  if (editorContent) editorContent.value = '';
  if (editorDate) editorDate.textContent = '';
}

// ============================================================
// UPDATE BUTTON STATES
// ============================================================
function updateButtonStates() {
  const saveBtn = document.getElementById('noteSaveBtn');
  const deleteBtn = document.getElementById('noteDeleteBtn');
  
  if (saveBtn) saveBtn.disabled = !isEditing;
  if (deleteBtn) deleteBtn.disabled = !isEditing;
}

// ============================================================
// EVENT LISTENERS
// ============================================================
function setupEventListeners() {
  const createBtn = document.getElementById('noteCreateBtn');
  const saveBtn = document.getElementById('noteSaveBtn');
  const deleteBtn = document.getElementById('noteDeleteBtn');
  
  if (createBtn) createBtn.addEventListener('click', createNewNote);
  if (saveBtn) saveBtn.addEventListener('click', saveCurrentNote);
  if (deleteBtn) deleteBtn.addEventListener('click', deleteCurrentNote);
  
  // Auto-save on content change (debounced)
  const editorContent = document.getElementById('noteEditorContent');
  if (editorContent) {
    let saveTimeout;
    editorContent.addEventListener('input', () => {
      clearTimeout(saveTimeout);
      saveTimeout = setTimeout(saveCurrentNote, 2000);
    });
  }
}

// ============================================================
// HELPERS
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

function showNotesError(message) {
  const errorEl = document.getElementById('notesError');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
    setTimeout(() => {
      errorEl.style.display = 'none';
    }, 3000);
  }
}

function showNotesSuccess(message) {
  const successEl = document.getElementById('notesSuccess');
  if (successEl) {
    successEl.textContent = message;
    successEl.style.display = 'block';
    setTimeout(() => {
      successEl.style.display = 'none';
    }, 2000);
  }
}

// ============================================================
// PAGE LOAD
// ============================================================
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeNotes);
} else {
  initializeNotes();
}

// ============================================================
// EXPORT
// ============================================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initializeNotes,
    createNewNote,
    saveCurrentNote,
    deleteCurrentNote
  };
}
