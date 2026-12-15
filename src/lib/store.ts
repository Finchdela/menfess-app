import fs from 'fs';
import path from 'path';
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

function readStore(): MenfessItem[] {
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

function writeStore(items: MenfessItem[]): void {
  memoryStore = items;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
  } catch {
    // Ignore write errors on read-only serverless filesystems (e.g. Vercel)
  }
}

export function listMenfess(category?: string, query?: string): MenfessItem[] {
  let items = [...readStore()].sort(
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

export function createMenfess(input: {
  to: string;
  category: MenfessCategory;
  message: string;
  song?: string;
}): MenfessItem {
  const items = readStore();
  const newItem: MenfessItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    to: input.to.trim() || 'Anonim',
    category: input.category,
    message: input.message.trim(),
    song: input.song?.trim() || undefined,
    likes: 0,
    createdAt: new Date().toISOString(),
  };

  const updated = [newItem, ...items].slice(0, 200);
  writeStore(updated);
  return newItem;
}

export function likeMenfess(id: string): MenfessItem | null {
  const items = readStore();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const updatedItem = { ...items[idx], likes: items[idx].likes + 1 };
  const updated = [...items];
  updated[idx] = updatedItem;
  writeStore(updated);
  return updatedItem;
}
