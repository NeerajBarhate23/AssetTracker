const DB_NAME = "factory-asset-idb";
const STORE_NAME = "sqlite-db";
const KEY = "db";
function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}
export async function loadPersistedDb() {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(KEY);
        req.onsuccess = () => {
            const result = req.result;
            resolve(result ? new Uint8Array(result) : null);
        };
        req.onerror = () => reject(req.error);
    });
}
export async function persistDb(bytes) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(bytes, KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
}
