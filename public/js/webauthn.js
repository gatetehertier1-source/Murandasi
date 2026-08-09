/* MURANDASI — fingerprint (WebAuthn platform authenticator) helpers.
   Requires the site to be served over https:// or http://localhost —
   browsers refuse WebAuthn on plain file:// or http:// on a real domain. */

function bufToBase64url(buf){
  const bytes = new Uint8Array(buf);
  let str = '';
  for(let i=0;i<bytes.length;i++) str += String.fromCharCode(bytes[i]);
  return btoa(str).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}

function base64urlToBuf(b64url){
  const b64 = b64url.replace(/-/g,'+').replace(/_/g,'/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const str = atob(b64 + pad);
  const buf = new Uint8Array(str.length);
  for(let i=0;i<str.length;i++) buf[i] = str.charCodeAt(i);
  return buf.buffer;
}

async function registerFingerprint(){
  if(!window.PublicKeyCredential){
    throw new Error('This browser/device does not support fingerprint verification.');
  }
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const userId = crypto.getRandomValues(new Uint8Array(16));

  const credential = await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: { name: 'MURANDASI' },
      user: { id: userId, name: 'admin', displayName: 'Admin' },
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

  const id = bufToBase64url(credential.rawId);
  localStorage.setItem(CRED_KEY, id);
  lockFingerprint(); // Lock fingerprint so no one else can register
  return id;
}

async function verifyFingerprint(){
  const id = localStorage.getItem(CRED_KEY);
  if(!id){ throw new Error('No fingerprint has been registered on this device yet.'); }
  if(!window.PublicKeyCredential){
    throw new Error('This browser/device does not support fingerprint verification.');
  }
  const challenge = crypto.getRandomValues(new Uint8Array(32));

  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge,
      allowCredentials: [{ id: base64urlToBuf(id), type: 'public-key' }],
      userVerification: 'required',
      timeout: 60000
    }
  });
  return !!assertion;
}

function clearFingerprint(){
  localStorage.removeItem(CRED_KEY);
}
