import fs from 'fs';
import path from 'path';
import { neon } from '@neondatabase/serverless';
import { MenfessCategory, MenfessItem } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'menfess.json');

const SEED_DATA: MenfessItem[] = [
  {
    id: 'seed-1',
    to: 'Anak Teknik Informatika',
    category: 'Confess',
    message:
      'Sebenarnya aku udah lama kagum sama cara kamu presentasi di kelas. Semoga tugas akhirnya lancar terus ya!',
    song: 'Nadin Amizah - Bertaut',
    likes: 12,
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 'seed-2',
    to: '@semua',
    category: 'Menfess',
    message:
      'Jangan lupa minum air putih hari ini. Yang lagi begadang ngerjain deadline, semangat!',
    likes: 8,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: 'seed-3',
    to: 'Kamu yang duduk di pojok perpus',
    category: 'Mention',
    message:
      'Tadi hoodie-nya keren banget, mau tanya beli di mana tapi keburu kamu keluar hehe.',
    song: 'Pamungkas - To the Bone',
    likes: 5,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

let memoryStore: MenfessItem[] | null = null;
let dbInitialized = false;

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

async function ensureTable(sql: ReturnType<typeof neon<false, false>>) {
  if (dbInitialized) return;
  await sql`
    CREATE TABLE IF NOT EXISTS menfess (
      id TEXT PRIMARY KEY,
      recipient TEXT NOT NULL,
      category TEXT NOT NULL,
      message TEXT NOT NULL,
      song TEXT,
      likes INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  dbInitialized = true;
}

function readLocalStore(): MenfessItem[] {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as MenfessItem[];
      memoryStore = parsed;
      return parsed;
    }
  } catch {
    // Fallback to seed data on read-only or missing fs
  }
  memoryStore = [...SEED_DATA];
  return memoryStore;
}

function writeLocalStore(items: MenfessItem[]): void {
  memoryStore = items;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
  } catch {
    // Ignore write errors on read-only serverless filesystems
  }
}

function mapRow(row: Record<string, unknown>): MenfessItem {
  return {
    id: String(row.id),
    to: String(row.recipient),
    category: row.category as MenfessCategory,
    message: String(row.message),
    song: row.song ? String(row.song) : undefined,
    likes: Number(row.likes ?? 0),
    createdAt: new Date(String(row.created_at)).toISOString(),
  };
}

export async function listMenfess(
  category?: string,
  query?: string
): Promise<MenfessItem[]> {
  const sql = getSql();
  if (sql) {
    await ensureTable(sql);
    const rows = (await sql`
      SELECT id, recipient, category, message, song, likes, created_at
      FROM menfess
      ORDER BY created_at DESC
      LIMIT 200
    `) as Record<string, unknown>[];

    let items = rows.map(mapRow);
    if (category && category !== 'All') {
      items = items.filter((item) => item.category === category);
    }
    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      items = items.filter(
        (item) =>
          item.to.toLowerCase().includes(q) ||
          item.message.toLowerCase().includes(q) ||
          (item.song && item.song.toLowerCase().includes(q))
      );
    }
    return items;
  }

  let items = [...readLocalStore()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (category && category !== 'All') {
    items = items.filter((item) => item.category === category);
  }

  if (query && query.trim()) {
    const q = query.trim().toLowerCase();
    items = items.filter(
      (item) =>
        item.to.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        (item.song && item.song.toLowerCase().includes(q))
    );
  }

  return items;
}

export async function getMenfessById(id: string): Promise<MenfessItem | null> {
  const sql = getSql();
  if (sql) {
    await ensureTable(sql);
    const rows = (await sql`
      SELECT id, recipient, category, message, song, likes, created_at
      FROM menfess
      WHERE id = ${id}
      LIMIT 1
    `) as Record<string, unknown>[];
    return rows[0] ? mapRow(rows[0]) : null;
  }

  return readLocalStore().find((item) => item.id === id) ?? null;
}

export async function createMenfess(input: {
  to: string;
  category: MenfessCategory;
  message: string;
  song?: string;
}): Promise<MenfessItem> {
  const newItem: MenfessItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    to: input.to.trim() || 'Anonim',
    category: input.category,
    message: input.message.trim(),
    song: input.song?.trim() || undefined,
    likes: 0,
    createdAt: new Date().toISOString(),
  };

  const sql = getSql();
  if (sql) {
    await ensureTable(sql);
    await sql`
      INSERT INTO menfess (id, recipient, category, message, song, likes, created_at)
      VALUES (${newItem.id}, ${newItem.to}, ${newItem.category}, ${newItem.message}, ${newItem.song ?? null}, 0, ${newItem.createdAt})
    `;
    return newItem;
  }

  const items = readLocalStore();
  const updated = [newItem, ...items].slice(0, 200);
  writeLocalStore(updated);
  return newItem;
}

export async function likeMenfess(id: string): Promise<MenfessItem | null> {
  const sql = getSql();
  if (sql) {
    await ensureTable(sql);
    const rows = (await sql`
      UPDATE menfess
      SET likes = likes + 1
      WHERE id = ${id}
      RETURNING id, recipient, category, message, song, likes, created_at
    `) as Record<string, unknown>[];
    return rows[0] ? mapRow(rows[0]) : null;
  }

  const items = readLocalStore();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const updatedItem = { ...items[idx], likes: items[idx].likes + 1 };
  const updated = [...items];
  updated[idx] = updatedItem;
  writeLocalStore(updated);
  return updatedItem;
}

