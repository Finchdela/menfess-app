'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Atom,
  Download,
  Heart,
  LogOut,
  Music,
  Search,
  Share2,
  UserCheck,
} from 'lucide-react';
import {
  MENFESS_CATEGORIES,
  MenfessCategory,
  MenfessItem,
} from '@/lib/types';

const CATEGORY_COLORS: Record<MenfessCategory, string> = {
  Confess: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Menfess: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  Mention: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Curhat: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  Random: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Baru saja';
  if (mins < 60) return `${mins}m lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}j lalu`;
  const days = Math.floor(hours / 24);
  return `${days}h lalu`;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [items, setItems] = useState<MenfessItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [igStatus, setIgStatus] = useState<Record<string, string>>({});

  async function fetchMenfess(cat = activeCategory, q = searchQuery) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (cat && cat !== 'All') params.set('category', cat);
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/menfess?${params.toString()}`);
      if (res.status === 401) {
        router.replace('/login?redirect=/admin');
        return;
      }
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) {
        setItems(data.items);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchMenfess(activeCategory, searchQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory]);

  async function handlePublishIg(id: string) {
    setPublishingId(id);
    setIgStatus((prev) => ({ ...prev, [id]: 'Mengirim ke IG Story...' }));
    try {
      const res = await fetch(`/api/menfess/${id}/publish-ig`, {
        method: 'POST',
      });
      if (res.status === 401) {
        router.replace('/login?redirect=/admin');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setIgStatus((prev) => ({
          ...prev,
          [id]: data.error || 'Gagal post ke IG.',
        }));
        return;
      }
      setIgStatus((prev) => ({
        ...prev,
        [id]: 'Berhasil dipost ke IG Story!',
      }));
    } catch {
      setIgStatus((prev) => ({ ...prev, [id]: 'Error jaringan.' }));
    } finally {
      setPublishingId(null);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-cyan-500/30">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Top Bar */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
              <Atom className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                Admin Dashboard — SaintekFess
              </h1>
              <p className="text-xs text-zinc-400">
                Kelola menfess masuk &amp; publish ke Instagram Story
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              Form Publik
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar
            </button>
          </div>
        </header>

        {/* Filter & Search */}
        <section className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {['All', ...MENFESS_CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeCategory === cat
                    ? 'bg-cyan-500 text-zinc-950'
                    : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchMenfess(activeCategory, searchQuery);
            }}
            className="relative"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tujuan atau pesan..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/70 py-1.5 pl-8 pr-3 text-xs text-zinc-200 placeholder-zinc-500 outline-none focus:border-cyan-500/50 sm:w-56"
            />
          </form>
        </section>

        {/* Menfess List (Admin Only) */}
        <section className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-8 text-center text-sm text-zinc-500">
              Memuat menfess...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-8 text-center text-sm text-zinc-500">
              Belum ada menfess yang masuk.
            </div>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-5 transition hover:border-cyan-500/30"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        CATEGORY_COLORS[item.category]
                      }`}
                    >
                      {item.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300">
                      <UserCheck className="h-3.5 w-3.5 text-cyan-400" />
                      Untuk: <span className="text-white">{item.to}</span>
                    </span>
                  </div>
                  <span className="text-xs text-zinc-500">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                  {item.message}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800/60 pt-3">
                  {item.song ? (
                    <div className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                      <Music className="h-3.5 w-3.5 text-cyan-400" />
                      <span>{item.song}</span>
                    </div>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 text-xs text-zinc-500">
                      <Heart className="h-3.5 w-3.5" />
                      {item.likes}
                    </span>

                    <a
                      href={`/api/menfess/${item.id}/story`}
                      download={`saintekfess-${item.id}.png`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-cyan-500/40 hover:text-cyan-300"
                    >
                      <Download className="h-3.5 w-3.5" />
                      IG Story
                    </a>

                    <button
                      type="button"
                      onClick={() => handlePublishIg(item.id)}
                      disabled={publishingId === item.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-cyan-500 disabled:opacity-50"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {publishingId === item.id ? 'Posting...' : 'Post IG'}
                    </button>
                  </div>
                </div>

                {igStatus[item.id] && (
                  <p className="mt-2 text-right text-[11px] text-cyan-300">
                    {igStatus[item.id]}
                  </p>
                )}
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
