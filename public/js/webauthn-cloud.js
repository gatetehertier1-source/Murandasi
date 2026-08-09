/* MURANDASI — WebAuthn with Cloud Sync
   
   This module handles:
   1. WebAuthn fingerprint registration & verification
   2. Syncing credentials to cloud database (Supabase)
   3. Cross-device fingerprint recognition
   
   REQUIREMENTS:
   - config.js must be loaded first
   - Supabase must be initialized
*/

const WEBAUTHN_OWNER_EMAIL = 'owner@murandasi.local'; // TODO: Replace with actual user email

function bufToBase64url(buf) {
  const bytes = new Uint8Array(buf);
  let str = '';
  for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlToBuf(b64url) {
  const b64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const str = atob(b64 + pad);
  const buf = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) buf[i] = str.charCodeAt(i);
  return buf.buffer;
}

// ============================================================
// CLOUD SYNC: Check if credential exists on cloud
// ============================================================
async function checkCloudCredentials() {
  try {
    const db = await initializeSupabase();
    const { data, error } = await db
      .from('webauthn_credentials')
      .select('credential_id, device_name')
      .eq('owner_email', WEBAUTHN_OWNER_EMAIL)
      .is('deleted_at', null);
    
    if (error) throw error;
    return data || [];
  } catch (e) {
    console.error('❌ Error checking cloud credentials:', e);
    return [];
  }
}

// ============================================================
// CLOUD SYNC: Save credential to cloud after registration
// ============================================================
async function saveCredentialToCloud(credentialId, publicKey, deviceName) {
  try {
    const db = await initializeSupabase();
    
    const { data, error } = await db
      .from('webauthn_credentials')
      .insert([{
        credential_id: credentialId,
        public_key: publicKey,
        owner_email: WEBAUTHN_OWNER_EMAIL,
        device_name: deviceName || 'Device',
        created_at: new Date().toISOString(),
      }])
      .select();
    
    if (error) throw error;
    console.log('✅ Credential saved to cloud:', data);
    return data?.[0];
  } catch (e) {
    console.error('❌ Error saving credential to cloud:', e);
    throw e;
  }
}

// ============================================================
// CLOUD SYNC: Update last verification time
// ============================================================
async function updateLastVerified(credentialId) {
  try {
    const db = await initializeSupabase();
    
    await db
      .from('webauthn_credentials')
      .update({ last_verified: new Date().toISOString() })
      .eq('credential_id', credentialId);
      
    console.log('✅ Verification time updated');
  } catch (e) {
    console.error('❌ Error updating verification:', e);
  }
}

// ============================================================
// REGISTER FINGERPRINT
// ============================================================
async function registerFingerprint() {
  if (!window.PublicKeyCredential) {
    throw new Error('This browser/device does not support fingerprint verification.');
  }

  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const userId = crypto.getRandomValues(new Uint8Array(16));

  try {
    const credential = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'MURANDASI' },
        user: {
          id: userId,
          name: WEBAUTHN_OWNER_EMAIL,
          displayName: 'Owner'
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },   // ES256
          { alg: -257, type: 'public-key' }  // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred'
        },
        timeout: 60000,
        attestation: 'none'
      }
    });

    if (!credential) throw new Error('Registration cancelled.');

    const credentialId = bufToBase64url(credential.rawId);
    const publicKeyBuffer = credential.response.getPublicKey();
    const publicKey = bufToBase64url(publicKeyBuffer);

    // Save to local storage (for offline fallback)
    localStorage.setItem('mrd_credential_id', credentialId);
    localStorage.setItem('mrd_fingerprint_locked', 'true');

    // Save to cloud database
    await saveCredentialToCloud(credentialId, publicKey, navigator.userAgent.substring(0, 50));

    console.log('✅ Fingerprint registered and synced to cloud');
    return credentialId;
  } catch (e) {
    console.error('❌ Fingerprint registration failed:', e);
    throw e;
  }
}

// ============================================================
// VERIFY FINGERPRINT (LOCAL)
// ============================================================
async function verifyFingerprint() {
  const credentialId = localStorage.getItem('mrd_credential_id');
  
  if (!credentialId) {
    throw new Error('No fingerprint registered on this device.');
  }

  if (!window.PublicKeyCredential) {
    throw new Error('This browser/device does not support fingerprint verification.');
  }

  const challenge = crypto.getRandomValues(new Uint8Array(32));

  try {
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [{ id: base64urlToBuf(credentialId), type: 'public-key' }],
        userVerification: 'required',
        timeout: 60000
      }
    });

    if (!assertion) throw new Error('Verification cancelled.');

    // Update cloud database with last verification time
    await updateLastVerified(credentialId);

    console.log('✅ Fingerprint verified');
    return true;
  } catch (e) {
    console.error('❌ Fingerprint verification failed:', e);
    throw e;
  }
}

// ============================================================
// CHECK FOR ENROLLED FINGERPRINTS (Cloud-First)
// ============================================================
async function hasEnrolledFingerprints() {
  // Check cloud first (cross-device)
  try {
    const cloudCreds = await checkCloudCredentials();
    if (cloudCreds.length > 0) {
      console.log('✅ Enrolled fingerprints found in cloud:', cloudCreds.length);
      return true;
    }
  } catch (e) {
    console.warn('⚠️ Cloud check failed, falling back to local:', e);
  }

  // Fallback to local
  return !!localStorage.getItem('mrd_credential_id');
}

// ============================================================
// CLEAR FINGERPRINT
// ============================================================
function clearFingerprint() {
  localStorage.removeItem('mrd_credential_id');
  localStorage.removeItem('mrd_fingerprint_locked');
  console.log('✅ Fingerprint cleared from local storage');
}

// ============================================================
// EXPORT
// ============================================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    registerFingerprint,
    verifyFingerprint,
    hasEnrolledFingerprints,
    clearFingerprint,
    checkCloudCredentials,
    saveCredentialToCloud,
    updateLastVerified
  };
}
