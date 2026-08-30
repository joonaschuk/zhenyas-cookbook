import { openDB } from 'idb';
import { blobToDataUrl, dataUrlToBlob } from './lib/blob.js';

const DB_NAME = 'zhenyas-cookbook';
const STORE = 'recipes';
const VERSION = 1;

export const CATEGORIES = ['savoury', 'sweet'];
export const BACKUP_FORMAT = 1;

let dbPromise = null;

function db() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains(STORE)) {
          const store = database.createObjectStore(STORE, { keyPath: 'id' });
          store.createIndex('category', 'category');
        }
      },
    });
  }
  return dbPromise;
}

/** crypto.randomUUID needs a secure context. https and localhost both qualify;
 *  the fallback only matters if the dev server is opened over plain http on a
 *  phone on the same network. */
export function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(
    16,
    20
  )}-${hex.slice(20)}`;
}

/** Fills in anything a stored record is missing, so a view never has to guard
 *  against a half-written row from an older version or a hand-edited backup. */
function hydrate(record) {
  if (!record) return record;
  return {
    notes: '',
    ingredients: [],
    steps: [],
    image: null,
    ...record,
  };
}

/** All recipes, or just one category. Unsorted — callers sort with the
 *  collation of the language currently on screen. */
export async function getAll(category) {
  const database = await db();
  const rows = category
    ? await database.getAllFromIndex(STORE, 'category', category)
    : await database.getAll(STORE);
  return rows.map(hydrate);
}

export async function getById(id) {
  return hydrate(await (await db()).get(STORE, id));
}

export async function save(recipe) {
  const database = await db();
  const now = Date.now();
  const record = {
    ...recipe,
    id: recipe.id || newId(),
    createdAt: recipe.createdAt || now,
    updatedAt: now,
  };
  await database.put(STORE, record);
  return record;
}

export async function remove(id) {
  await (await db()).delete(STORE, id);
}

export async function count() {
  return (await db()).count(STORE);
}

/** Everything in one plain object, images inlined as base64 data URLs so the
 *  backup is a single portable file. */
export async function exportAll() {
  const recipes = await getAll();
  recipes.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

  const serialised = [];
  for (const recipe of recipes) {
    serialised.push({
      ...recipe,
      image: recipe.image ? await blobToDataUrl(recipe.image) : null,
    });
  }

  return {
    app: 'zhenyas-cookbook',
    format: BACKUP_FORMAT,
    exportedAt: new Date().toISOString(),
    recipes: serialised,
  };
}

function toLines(value) {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string') {
    return value
      .split('\n')
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

/** Accepts an exportAll() payload, or a bare array of recipes. Throws if the
 *  file is not recognisable; drops individual entries that make no sense. */
export function parseBackup(data) {
  const list = Array.isArray(data) ? data : data && data.recipes;
  if (!Array.isArray(list)) throw new Error('Not a Zhenya’s CookBook backup');

  const now = Date.now();
  return list
    .filter((r) => r && typeof r.name === 'string' && r.name.trim())
    .map((r) => ({
      id: typeof r.id === 'string' && r.id ? r.id : newId(),
      category: CATEGORIES.includes(r.category) ? r.category : 'savoury',
      name: String(r.name).trim(),
      image: typeof r.image === 'string' && r.image.startsWith('data:') ? r.image : null,
      ingredients: toLines(r.ingredients),
      steps: toLines(r.steps),
      notes: typeof r.notes === 'string' ? r.notes : '',
      createdAt: Number.isFinite(r.createdAt) ? r.createdAt : now,
      updatedAt: Number.isFinite(r.updatedAt) ? r.updatedAt : now,
    }));
}

/**
 * @param {'merge'|'replace'} mode  merge keeps what is on the phone and takes
 *   the newer copy of anything that collides; replace clears the store first.
 * @returns {number} how many recipes were written.
 */
export async function importAll(data, mode = 'merge') {
  const parsed = parseBackup(data);

  // Base64 is decoded up front: an IndexedDB transaction closes as soon as it
  // waits on anything that is not another IndexedDB request.
  const prepared = parsed.map((r) => ({
    ...r,
    image: r.image ? dataUrlToBlob(r.image) : null,
  }));

  const database = await db();
  const tx = database.transaction(STORE, 'readwrite');
  const store = tx.store;

  if (mode === 'replace') await store.clear();

  let written = 0;
  for (const recipe of prepared) {
    if (mode === 'merge') {
      const existing = await store.get(recipe.id);
      if (existing && (existing.updatedAt || 0) >= recipe.updatedAt) continue;
    }
    await store.put(recipe);
    written += 1;
  }

  await tx.done;
  return written;
}
