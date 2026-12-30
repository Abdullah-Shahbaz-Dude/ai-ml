/** Store original mistake images as blobs, separately from localStorage text records. */
const DATABASE_NAME = "toi-mistake-photos-v1";
const STORE_NAME = "photos";
export const MAX_MISTAKE_PHOTO_BYTES = 12 * 1024 * 1024;
export const MISTAKE_PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";

function openPhotoDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("Photo storage is unavailable in this browser."));
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open photo storage."));
    request.onblocked = () => reject(new Error("Photo storage is blocked by another browser tab."));
  });
}

async function runPhotoTransaction<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openPhotoDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, mode);
      const request = action(tx.objectStore(STORE_NAME));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error ?? request.error ?? new Error("Could not access photo storage."));
      tx.onabort = () => reject(tx.error ?? new Error("Photo storage was interrupted."));
    });
  } finally { db.close(); }
}

function photoKey(owner: string, id: string): string { return owner + ":" + id; }

export async function saveMistakePhoto(owner: string, id: string, photo: Blob): Promise<void> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type) || !photo.size || photo.size > MAX_MISTAKE_PHOTO_BYTES) {
    throw new Error("Choose a JPEG, PNG or WebP image up to 12 MB.");
  }
  await runPhotoTransaction("readwrite", (store) => store.put(photo, photoKey(owner, id)));
}
export async function loadMistakePhoto(owner: string, id: string): Promise<Blob | null> {
  const result = await runPhotoTransaction("readonly", (store) => store.get(photoKey(owner, id)));
  return result instanceof Blob ? result : null;
}
export async function removeMistakePhoto(owner: string, id: string): Promise<void> {
  await runPhotoTransaction("readwrite", (store) => store.delete(photoKey(owner, id)));
}
