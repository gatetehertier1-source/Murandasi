/* MURANDASI — access control
   NOTE: this runs entirely in the browser. The admin code below is
   readable by anyone who opens the page source or dev tools — it keeps
   out casual snooping, it is not cryptographic security. To change the
   code, edit ADMIN_CODE below. */
const ADMIN_CODE = "GateteH1";
const SESSION_KEY = "mrd_session";     // sessionStorage: 'code' | 'full'
const CRED_KEY = "mrd_credential_id";  // localStorage: registered fingerprint id
const FINGERPRINT_LOCK = "mrd_fingerprint_locked"; // localStorage: owner has locked fingerprint

function hasFingerprint(){
  return !!localStorage.getItem(CRED_KEY);
}

function isFingerprintLocked(){
  return !!localStorage.getItem(FINGERPRINT_LOCK);
}

function lockFingerprint(){
  localStorage.setItem(FINGERPRINT_LOCK, 'true');
}

function sessionLevel(){
  return sessionStorage.getItem(SESSION_KEY) || '';
}

/* Use on: pictures.html, files.html, notes.html, dashboard.html */
function requireFullAccess(){
  const level = sessionLevel();
  if(hasFingerprint()){
    if(level !== 'full'){ window.location.href = 'index.html'; }
  } else {
    // no fingerprint set up yet — allow through on code alone so the
    // person can reach Settings and register one, but nudge them there.
    if(level !== 'code' && level !== 'full'){ window.location.href = 'index.html'; }
  }
}

/* Use on: settings.html */
function requireCodeAccess(){
  const level = sessionLevel();
  if(level !== 'code' && level !== 'full'){ window.location.href = 'index.html'; }
}

function markCodeVerified(){ sessionStorage.setItem(SESSION_KEY, 'code'); }
function markFullyVerified(){ sessionStorage.setItem(SESSION_KEY, 'full'); }

function logout(){
  sessionStorage.removeItem(SESSION_KEY);
  window.location.href = 'index.html';
}

function niceId(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}

function niceDate(ts){
  const d = new Date(ts);
  return d.toLocaleDateString(undefined,{ day:'2-digit', month:'short', year:'numeric' }) +
    ' · ' + d.toLocaleTimeString(undefined,{ hour:'2-digit', minute:'2-digit' });
}

function fileToDataURL(file){
  return new Promise((resolve,reject)=>{
    const r = new FileReader();
    r.onload = ()=>resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

function humanSize(bytes){
  if(bytes < 1024) return bytes + ' B';
  if(bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' KB';
  return (bytes/1024/1024).toFixed(1) + ' MB';
}
