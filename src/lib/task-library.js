import { normalizeScheduleEntry } from './calendar';
import { getUserStoreKey } from './local-store';
import { TODO_STATUS, getMaterialStatus, normalizeTodoStatus } from './todo-status';

const DB_NAME = 'kiroku-library';
const DB_VERSION = 2;
const STORE_ATTACHMENTS = 'attachments';
const STORE_ATTACHMENT_BLOBS = 'attachmentBlobs';
const STORE_MATERIALS = 'materials';
const STORE_MATERIAL_IMAGE_BLOBS = 'materialImageBlobs';

const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);

const DOCUMENT_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  'application/zip',
  'application/x-zip-compressed',
]);

const DOCUMENT_EXTENSIONS = new Set([
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'txt',
  'csv',
  'zip',
]);

const EXTENSION_MIME = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  pdf: 'application/pdf',
  txt: 'text/plain',
  csv: 'text/csv',
  zip: 'application/zip',
};

export const ATTACHMENT_LIMITS = Object.freeze({
  imageBytes: 5 * 1024 * 1024,
  fileBytes: 10 * 1024 * 1024,
  perTodo: 5,
});

export const MATERIAL_LIMITS = Object.freeze({
  perTodo: 20,
  titleLength: 120,
  contentLength: 20000,
  imagesPerMaterial: 5,
});

export const MATERIAL_IMAGE_ACCEPT =
  '.jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif';

export const ATTACHMENT_ACCEPT =
  '.jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,image/jpeg,image/png,image/webp,image/gif,application/pdf,text/plain,text/csv,application/zip';

export class TaskLibraryError extends Error {
  constructor(message, code = 'library') {
    super(message);
    this.name = 'TaskLibraryError';
    this.code = code;
  }
}

let dbPromise = null;

function normalizeTodoId(todoId) {
  if (todoId === undefined || todoId === null || todoId === '') return '';
  return String(todoId);
}

function getIndexedDb() {
  if (typeof window === 'undefined' || !window.indexedDB) return null;
  return window.indexedDB;
}

function toLibraryError(error, fallback = 'Gagal mengakses penyimpanan lokal browser.') {
  if (error instanceof TaskLibraryError) return error;
  if (error?.name === 'QuotaExceededError') {
    return new TaskLibraryError(
      'Penyimpanan browser penuh. Hapus beberapa lampiran atau materi lama lalu coba lagi.',
      'quota'
    );
  }
  return new TaskLibraryError(fallback);
}

function openLibraryDb() {
  const indexedDb = getIndexedDb();

  if (!indexedDb) {
    return Promise.reject(
      new TaskLibraryError(
        'Browser ini tidak mendukung penyimpanan lokal IndexedDB.',
        'unsupported'
      )
    );
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDb.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_ATTACHMENTS)) {
        const store = db.createObjectStore(STORE_ATTACHMENTS, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('todoId', 'todoId', { unique: false });
        store.createIndex('userKey', 'userKey', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_ATTACHMENT_BLOBS)) {
        db.createObjectStore(STORE_ATTACHMENT_BLOBS, { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains(STORE_MATERIALS)) {
        const store = db.createObjectStore(STORE_MATERIALS, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('todoId', 'todoId', { unique: false });
        store.createIndex('userKey', 'userKey', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_MATERIAL_IMAGE_BLOBS)) {
        db.createObjectStore(STORE_MATERIAL_IMAGE_BLOBS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(toLibraryError(request.error));
    };

    request.onblocked = () => {
      dbPromise = null;
      reject(
        new TaskLibraryError(
          'Penyimpanan lokal sedang dipakai tab Kiroku lain. Tutup tab tersebut lalu coba lagi.',
          'blocked'
        )
      );
    };
  });

  return dbPromise;
}

function requestAsPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function waitForTransaction(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () =>
      reject(tx.error || new TaskLibraryError('Penyimpanan lokal dibatalkan.'));
  });
}

function getFileExtension(name) {
  const clean = String(name || '');
  const dot = clean.lastIndexOf('.');
  return dot >= 0 ? clean.slice(dot + 1).toLowerCase() : '';
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const value = bytes / 1024 ** exponent;
  const rounded = exponent === 0 ? value : Math.round(value * 10) / 10;
  return `${rounded} ${units[exponent]}`;
}

export function isImageAttachment(attachment) {
  return attachment?.kind === 'image';
}

export function validateAttachmentFile(file) {
  if (!file || typeof file.size !== 'number' || typeof file.slice !== 'function') {
    throw new TaskLibraryError('File tidak valid.');
  }

  const name = String(file.name || 'lampiran').slice(0, 255);
  const extension = getFileExtension(name);
  const type = String(file.type || '').toLowerCase();

  let kind = null;

  if (IMAGE_TYPES.has(type)) {
    kind = 'image';
  } else if (DOCUMENT_TYPES.has(type)) {
    kind = 'file';
  } else if (IMAGE_EXTENSIONS.has(extension)) {
    kind = 'image';
  } else if (DOCUMENT_EXTENSIONS.has(extension)) {
    kind = 'file';
  }

  if (!kind) {
    throw new TaskLibraryError(
      `Format "${name}" tidak didukung. Gunakan gambar, PDF, dokumen, spreadsheet, presentasi, teks, CSV, atau ZIP.`
    );
  }

  const limit =
    kind === 'image' ? ATTACHMENT_LIMITS.imageBytes : ATTACHMENT_LIMITS.fileBytes;

  if (file.size > limit) {
    throw new TaskLibraryError(
      `Ukuran "${name}" (${formatFileSize(file.size)}) melebihi batas ${formatFileSize(limit)}.`
    );
  }

  return {
    kind,
    name,
    size: file.size,
    type:
      kind === 'image'
        ? type || EXTENSION_MIME[extension] || 'image/jpeg'
        : type || EXTENSION_MIME[extension] || 'application/octet-stream',
  };
}

export function validateMaterialInput({ judul, isi, imageCount = 0 } = {}) {
  const content = String(isi ?? '').trim();
  const images = Math.max(0, Number(imageCount) || 0);

  if (!content && images === 0) {
    throw new TaskLibraryError('Materi harus berisi teks atau gambar.');
  }

  if (content.length > MATERIAL_LIMITS.contentLength) {
    throw new TaskLibraryError(
      `Isi materi maksimal ${MATERIAL_LIMITS.contentLength.toLocaleString('id-ID')} karakter.`
    );
  }

  if (images > MATERIAL_LIMITS.imagesPerMaterial) {
    throw new TaskLibraryError(
      `Maksimal ${MATERIAL_LIMITS.imagesPerMaterial} gambar per materi.`
    );
  }

  return {
    judul: String(judul ?? '').trim().slice(0, MATERIAL_LIMITS.titleLength),
    isi: content,
  };
}

export function validateMaterialImage(file) {
  const validated = validateAttachmentFile(file);

  if (validated.kind !== 'image') {
    throw new TaskLibraryError('Materi hanya bisa memuat gambar JPG, PNG, WEBP, atau GIF.');
  }

  return validated;
}

function createMaterialImageId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeMaterialRecord(row) {
  const images = Array.isArray(row?.images)
    ? row.images.filter((image) => image && image.id)
    : [];
  const createdAt = row?.createdAt || row?.updatedAt || '';
  const updatedAt = row?.updatedAt || createdAt;

  return {
    ...row,
    judul: row?.judul || '',
    isi: row?.isi || '',
    schedule: normalizeScheduleEntry(row?.schedule),
    images,
    status: normalizeTodoStatus(row?.status),
    startedAt: row?.startedAt || null,
    completedAt: row?.completedAt || null,
    createdAt,
    updatedAt,
  };
}

function sortAttachments(rows) {
  return [...rows].sort(
    (left, right) =>
      String(right.createdAt).localeCompare(String(left.createdAt)) ||
      right.id - left.id
  );
}

function sortMaterials(rows) {
  return [...rows].sort(
    (left, right) =>
      String(right.updatedAt).localeCompare(String(left.updatedAt)) ||
      right.id - left.id
  );
}

async function getAllByIndex(db, storeName, indexName, key) {
  const tx = db.transaction(storeName, 'readonly');
  return requestAsPromise(
    tx.objectStore(storeName).index(indexName).getAll(IDBKeyRange.only(key))
  );
}

export async function listAttachments(todoId) {
  const key = normalizeTodoId(todoId);
  if (!key) return [];

  try {
    const db = await openLibraryDb();
    const rows = await getAllByIndex(db, STORE_ATTACHMENTS, 'todoId', key);
    return sortAttachments(rows);
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function addAttachment(todoId, user, file) {
  const key = normalizeTodoId(todoId);

  if (!key) throw new TaskLibraryError('Tugas tidak valid.');
  if (!user) throw new TaskLibraryError('Sesi pengguna tidak ditemukan.');

  const validated = validateAttachmentFile(file);

  try {
    const db = await openLibraryDb();
    const tx = db.transaction(
      [STORE_ATTACHMENTS, STORE_ATTACHMENT_BLOBS],
      'readwrite'
    );
    const done = waitForTransaction(tx);
    done.catch(() => {});

    const attachmentStore = tx.objectStore(STORE_ATTACHMENTS);
    const count = await requestAsPromise(
      attachmentStore.index('todoId').count(IDBKeyRange.only(key))
    );

    if (count >= ATTACHMENT_LIMITS.perTodo) {
      tx.abort();
      throw new TaskLibraryError(
        `Maksimal ${ATTACHMENT_LIMITS.perTodo} lampiran per tugas.`
      );
    }

    const meta = {
      todoId: key,
      userKey: getUserStoreKey(user),
      name: validated.name,
      type: validated.type,
      size: validated.size,
      kind: validated.kind,
      createdAt: new Date().toISOString(),
    };

    const id = await requestAsPromise(attachmentStore.add(meta));
    tx.objectStore(STORE_ATTACHMENT_BLOBS).add({ id, blob: file });
    await done;

    return { ...meta, id };
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function getAttachmentBlob(id) {
  try {
    const db = await openLibraryDb();
    const tx = db.transaction(STORE_ATTACHMENT_BLOBS, 'readonly');
    const record = await requestAsPromise(tx.objectStore(STORE_ATTACHMENT_BLOBS).get(id));
    return record?.blob ?? null;
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function removeAttachment(id) {
  try {
    const db = await openLibraryDb();
    const tx = db.transaction(
      [STORE_ATTACHMENTS, STORE_ATTACHMENT_BLOBS],
      'readwrite'
    );
    const done = waitForTransaction(tx);
    done.catch(() => {});
    tx.objectStore(STORE_ATTACHMENTS).delete(id);
    tx.objectStore(STORE_ATTACHMENT_BLOBS).delete(id);
    await done;
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function listMaterials(todoId) {
  const key = normalizeTodoId(todoId);
  if (!key) return [];

  try {
    const db = await openLibraryDb();
    const rows = await getAllByIndex(db, STORE_MATERIALS, 'todoId', key);
    return sortMaterials(rows.map(normalizeMaterialRecord));
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function addMaterial(todoId, user, input = {}) {
  const key = normalizeTodoId(todoId);

  if (!key) throw new TaskLibraryError('Tugas tidak valid.');
  if (!user) throw new TaskLibraryError('Sesi pengguna tidak ditemukan.');

  const imageFiles = Array.isArray(input.images) ? input.images : [];
  const validatedImages = imageFiles.map(validateMaterialImage);
  const normalized = validateMaterialInput({
    judul: input.judul,
    isi: input.isi,
    imageCount: validatedImages.length,
  });
  const normalizedSchedule = normalizeScheduleEntry(input.schedule);

  try {
    const db = await openLibraryDb();
    const tx = db.transaction(
      [STORE_MATERIALS, STORE_MATERIAL_IMAGE_BLOBS],
      'readwrite'
    );
    const done = waitForTransaction(tx);
    done.catch(() => {});

    const store = tx.objectStore(STORE_MATERIALS);
    const count = await requestAsPromise(
      store.index('todoId').count(IDBKeyRange.only(key))
    );

    if (count >= MATERIAL_LIMITS.perTodo) {
      tx.abort();
      throw new TaskLibraryError(
        `Maksimal ${MATERIAL_LIMITS.perTodo} materi per tugas.`
      );
    }

    const now = new Date().toISOString();
    const images = validatedImages.map((meta) => ({
      id: createMaterialImageId(),
      name: meta.name,
      type: meta.type,
      size: meta.size,
      kind: 'image',
      createdAt: now,
    }));

    const material = {
      todoId: key,
      userKey: getUserStoreKey(user),
      judul: normalized.judul,
      isi: normalized.isi,
      schedule: normalizedSchedule,
      images,
      status: TODO_STATUS.BELUM,
      startedAt: null,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const id = await requestAsPromise(store.add(material));
    const blobStore = tx.objectStore(STORE_MATERIAL_IMAGE_BLOBS);

    images.forEach((image, index) => {
      blobStore.add({ id: image.id, blob: imageFiles[index] });
    });

    await done;

    return normalizeMaterialRecord({ ...material, id });
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function updateMaterial(id, input = {}) {
  const newImageFiles = Array.isArray(input.newImages) ? input.newImages : [];
  const validatedNewImages = newImageFiles.map(validateMaterialImage);

  try {
    const db = await openLibraryDb();
    const tx = db.transaction(
      [STORE_MATERIALS, STORE_MATERIAL_IMAGE_BLOBS],
      'readwrite'
    );
    const done = waitForTransaction(tx);
    done.catch(() => {});

    const store = tx.objectStore(STORE_MATERIALS);
    const existingRaw = await requestAsPromise(store.get(id));

    if (!existingRaw) {
      tx.abort();
      throw new TaskLibraryError('Materi tidak ditemukan.');
    }

    const existing = normalizeMaterialRecord(existingRaw);
    const contentTouched = ['judul', 'isi', 'newImages', 'removeImageIds'].some(
      (field) => input[field] !== undefined
    );
    const scheduleTouched = input.schedule !== undefined;
    const statusTouched = input.status !== undefined;

    const removeIds = new Set(
      Array.isArray(input.removeImageIds) ? input.removeImageIds : []
    );
    const keptImages = existing.images.filter((image) => !removeIds.has(image.id));
    const removedImages = existing.images.filter((image) => removeIds.has(image.id));
    const totalImages = keptImages.length + validatedNewImages.length;

    let content = { judul: existing.judul, isi: existing.isi };

    if (contentTouched) {
      try {
        content = validateMaterialInput({
          judul: input.judul !== undefined ? input.judul : existing.judul,
          isi: input.isi !== undefined ? input.isi : existing.isi,
          imageCount: totalImages,
        });
      } catch (error) {
        tx.abort();
        throw error;
      }
    }

    const now = new Date().toISOString();
    const nextStatus = statusTouched
      ? normalizeTodoStatus(input.status)
      : getMaterialStatus(existing);
    const statusChanged = nextStatus !== getMaterialStatus(existing);

    let startedAt = existing.startedAt;
    if (input.startedAt !== undefined) {
      startedAt = input.startedAt;
    } else if (nextStatus === TODO_STATUS.SEDANG && !startedAt) {
      startedAt = now;
    }

    let completedAt = existing.completedAt;
    if (nextStatus === TODO_STATUS.SELESAI) {
      completedAt =
        input.completedAt !== undefined
          ? input.completedAt
          : existing.completedAt || now;
    } else if (statusChanged || input.completedAt === null) {
      completedAt = null;
    }

    const appendedImages = validatedNewImages.map((meta) => ({
      id: createMaterialImageId(),
      name: meta.name,
      type: meta.type,
      size: meta.size,
      kind: 'image',
      createdAt: now,
    }));

    const updated = {
      ...existing,
      judul: content.judul,
      isi: content.isi,
      schedule: scheduleTouched
        ? normalizeScheduleEntry(input.schedule)
        : existing.schedule,
      images: [...keptImages, ...appendedImages],
      status: nextStatus,
      startedAt,
      completedAt,
      updatedAt:
        contentTouched || scheduleTouched ? now : existing.updatedAt,
    };

    const blobStore = tx.objectStore(STORE_MATERIAL_IMAGE_BLOBS);

    removedImages.forEach((image) => {
      blobStore.delete(image.id);
    });

    appendedImages.forEach((image, index) => {
      blobStore.add({ id: image.id, blob: newImageFiles[index] });
    });

    store.put(updated);
    await done;

    return normalizeMaterialRecord(updated);
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function getMaterialImageBlob(id) {
  try {
    const db = await openLibraryDb();
    const tx = db.transaction(STORE_MATERIAL_IMAGE_BLOBS, 'readonly');
    const record = await requestAsPromise(
      tx.objectStore(STORE_MATERIAL_IMAGE_BLOBS).get(id)
    );
    return record?.blob ?? null;
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function removeMaterial(id) {
  try {
    const db = await openLibraryDb();
    const tx = db.transaction(
      [STORE_MATERIALS, STORE_MATERIAL_IMAGE_BLOBS],
      'readwrite'
    );
    const done = waitForTransaction(tx);
    done.catch(() => {});

    const store = tx.objectStore(STORE_MATERIALS);
    const existingRaw = await requestAsPromise(store.get(id));
    const existing = existingRaw ? normalizeMaterialRecord(existingRaw) : null;
    const blobStore = tx.objectStore(STORE_MATERIAL_IMAGE_BLOBS);

    if (existing) {
      existing.images.forEach((image) => blobStore.delete(image.id));
      store.delete(id);
    }

    await done;
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function getCountsForTodos(todoIds) {
  const ids = Array.from(
    new Set((todoIds || []).map(normalizeTodoId).filter(Boolean))
  );
  const result = {};

  for (const id of ids) {
    result[id] = {
      attachments: 0,
      materials: 0,
      materialsDone: 0,
      materialsPending: 0,
      startedAt: '',
    };
  }

  if (!ids.length) return result;

  try {
    const db = await openLibraryDb();
    const tx = db.transaction(
      [STORE_ATTACHMENTS, STORE_MATERIALS],
      'readonly'
    );
    const attachmentIndex = tx.objectStore(STORE_ATTACHMENTS).index('todoId');
    const materialIndex = tx.objectStore(STORE_MATERIALS).index('todoId');

    const attachmentRequests = ids.map((id) =>
      requestAsPromise(attachmentIndex.count(IDBKeyRange.only(id)))
    );
    const materialRequests = ids.map((id) =>
      requestAsPromise(materialIndex.getAll(IDBKeyRange.only(id)))
    );

    const [attachmentCounts, materialRows] = await Promise.all([
      Promise.all(attachmentRequests),
      Promise.all(materialRequests),
    ]);

    ids.forEach((id, index) => {
      const materials = materialRows[index] || [];
      const materialsDone = materials.filter(
        (material) => getMaterialStatus(material) === TODO_STATUS.SELESAI
      ).length;
      let startedAt = '';
      let startedMoment = Infinity;

      for (const material of materials) {
        const value = material?.startedAt;
        if (typeof value !== 'string' || !value) continue;

        const moment = new Date(value).getTime();
        if (Number.isNaN(moment) || moment >= startedMoment) continue;

        startedAt = value;
        startedMoment = moment;
      }

      result[id] = {
        attachments: attachmentCounts[index] || 0,
        materials: materials.length,
        materialsDone,
        materialsPending: materials.length - materialsDone,
        startedAt,
      };
    });

    return result;
  } catch (error) {
    throw toLibraryError(error);
  }
}

async function removeRecordsByIndex(db, indexName, key, predicate) {
  const [attachments, materials] = await Promise.all([
    getAllByIndex(db, STORE_ATTACHMENTS, indexName, key),
    getAllByIndex(db, STORE_MATERIALS, indexName, key),
  ]);

  const attachmentsToRemove = attachments.filter(predicate);
  const materialsToRemove = materials.filter(predicate);

  if (!attachmentsToRemove.length && !materialsToRemove.length) return;

  const tx = db.transaction(
    [
      STORE_ATTACHMENTS,
      STORE_ATTACHMENT_BLOBS,
      STORE_MATERIALS,
      STORE_MATERIAL_IMAGE_BLOBS,
    ],
    'readwrite'
  );
  const done = waitForTransaction(tx);
  done.catch(() => {});

  const attachmentStore = tx.objectStore(STORE_ATTACHMENTS);
  const blobStore = tx.objectStore(STORE_ATTACHMENT_BLOBS);
  const materialStore = tx.objectStore(STORE_MATERIALS);
  const materialBlobStore = tx.objectStore(STORE_MATERIAL_IMAGE_BLOBS);

  for (const attachment of attachmentsToRemove) {
    attachmentStore.delete(attachment.id);
    blobStore.delete(attachment.id);
  }

  for (const material of materialsToRemove) {
    const images = Array.isArray(material.images) ? material.images : [];
    images.forEach((image) => materialBlobStore.delete(image.id));
    materialStore.delete(material.id);
  }

  await done;
}

export async function clearUserLibrary(user) {
  if (!user) return;

  try {
    const db = await openLibraryDb();
    await removeRecordsByIndex(db, 'userKey', getUserStoreKey(user), () => true);
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function pruneUserLibrary(user, todoIds) {
  if (!user) return;

  const keep = new Set(
    (todoIds || []).map(normalizeTodoId).filter(Boolean)
  );

  try {
    const db = await openLibraryDb();
    await removeRecordsByIndex(
      db,
      'userKey',
      getUserStoreKey(user),
      (record) => !keep.has(record.todoId)
    );
  } catch (error) {
    throw toLibraryError(error);
  }
}

export async function removeTodoLibrary(todoId) {
  const key = normalizeTodoId(todoId);
  if (!key) return;

  try {
    const db = await openLibraryDb();
    await removeRecordsByIndex(
      db,
      'todoId',
      key,
      () => true
    );
  } catch (error) {
    throw toLibraryError(error);
  }
}
