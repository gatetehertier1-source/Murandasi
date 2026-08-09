/* MURANDASI — local storage vault (IndexedDB).
   Everything lives only in this browser, on this device. Clearing
   browser data / site data will erase it — there is no cloud copy. */
const DB_NAME = 'murandasiDB';
const DB_VERSION = 2;
const STORES = ['pictures','files','notes','albums'];

function openDB(){
  return new Promise((resolve,reject)=>{
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e)=>{
      const db = e.target.result;
      STORES.forEach(name=>{
        if(!db.objectStoreNames.contains(name)){
          db.createObjectStore(name, { keyPath:'id' });
        }
      });
    };
    req.onsuccess = ()=>resolve(req.result);
    req.onerror = ()=>reject(req.error);
  });
}

async function dbPut(store, obj){
  const db = await openDB();
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(store,'readwrite');
    tx.objectStore(store).put(obj);
    tx.oncomplete = ()=>resolve(obj);
    tx.onerror = ()=>reject(tx.error);
  });
}

async function dbGetAll(store){
  const db = await openDB();
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(store,'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = ()=>resolve(req.result.sort((a,b)=>b.createdAt-a.createdAt));
    req.onerror = ()=>reject(req.error);
  });
}

async function dbDelete(store, id){
  const db = await openDB();
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(store,'readwrite');
    tx.objectStore(store).delete(id);
    tx.oncomplete = ()=>resolve(true);
    tx.onerror = ()=>reject(tx.error);
  });
}
