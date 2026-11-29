import type { Podcast, StudyDocument } from "@/lib/types";

const DB_NAME = "studyflow-classique";
const DB_VERSION = 1;
const DOCUMENTS = "documents";
const PODCASTS = "podcasts";

let databasePromise: Promise<IDBDatabase> | null = null;

function openDatabase(): Promise<IDBDatabase> {
  if (databasePromise) {
    return databasePromise;
  }

  databasePromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Le stockage local n’est pas disponible dans ce navigateur."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(DOCUMENTS)) {
        const store = db.createObjectStore(DOCUMENTS, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
      }
      if (!db.objectStoreNames.contains(PODCASTS)) {
        const store = db.createObjectStore(PODCASTS, { keyPath: "id" });
        store.createIndex("documentId", "documentId");
        store.createIndex("createdAt", "createdAt");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Ouverture du stockage impossible."));
  });

  return databasePromise;
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Lecture du stockage impossible."));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Écriture du stockage impossible."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Écriture annulée."));
  });
}

export async function putDocument(document: StudyDocument) {
  const db = await openDatabase();
  const transaction = db.transaction(DOCUMENTS, "readwrite");
  transaction.objectStore(DOCUMENTS).put(document);
  await transactionDone(transaction);
  return document;
}

export async function getDocument(id: string) {
  const db = await openDatabase();
  const transaction = db.transaction(DOCUMENTS, "readonly");
  const document = await requestToPromise<StudyDocument | undefined>(
    transaction.objectStore(DOCUMENTS).get(id),
  );
  return document ?? null;
}

export async function listDocuments() {
  const db = await openDatabase();
  const transaction = db.transaction(DOCUMENTS, "readonly");
  const documents = await requestToPromise<StudyDocument[]>(
    transaction.objectStore(DOCUMENTS).index("createdAt").getAll(),
  );
  return documents.reverse();
}

export async function deleteDocument(id: string) {
  const db = await openDatabase();
  const transaction = db.transaction([DOCUMENTS, PODCASTS], "readwrite");
  transaction.objectStore(DOCUMENTS).delete(id);
  const podcastIndex = transaction.objectStore(PODCASTS).index("documentId");
  const keys = await requestToPromise<IDBValidKey[]>(podcastIndex.getAllKeys(id));
  for (const key of keys) {
    transaction.objectStore(PODCASTS).delete(key);
  }
  await transactionDone(transaction);
}

export async function putPodcast(podcast: Podcast) {
  const db = await openDatabase();
  const transaction = db.transaction(PODCASTS, "readwrite");
  transaction.objectStore(PODCASTS).put(podcast);
  await transactionDone(transaction);
  return podcast;
}

export async function getPodcast(id: string) {
  const db = await openDatabase();
  const transaction = db.transaction(PODCASTS, "readonly");
  const podcast = await requestToPromise<Podcast | undefined>(
    transaction.objectStore(PODCASTS).get(id),
  );
  return podcast ?? null;
}

export async function listPodcasts() {
  const db = await openDatabase();
  const transaction = db.transaction(PODCASTS, "readonly");
  const podcasts = await requestToPromise<Podcast[]>(
    transaction.objectStore(PODCASTS).index("createdAt").getAll(),
  );
  return podcasts.reverse();
}

export async function getPodcastForDocument(documentId: string) {
  const db = await openDatabase();
  const transaction = db.transaction(PODCASTS, "readonly");
  const podcasts = await requestToPromise<Podcast[]>(
    transaction.objectStore(PODCASTS).index("documentId").getAll(documentId),
  );
  return podcasts.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
}

export async function clearWorkspace() {
  const db = await openDatabase();
  const transaction = db.transaction([DOCUMENTS, PODCASTS], "readwrite");
  transaction.objectStore(DOCUMENTS).clear();
  transaction.objectStore(PODCASTS).clear();
  await transactionDone(transaction);
}
