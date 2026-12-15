'use client';

import { useEffect, useState } from 'react';
import {
  Download,
  Heart,
  Share2,
  MessageSquarePlus,
  Music,
  Search,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  MENFESS_CATEGORIES,
  MenfessCategory,
  MenfessItem,
} from '@/lib/types';

const CATEGORY_COLORS: Record<MenfessCategory, string> = {
  Confess: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Menfess: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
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

export default function HomePage() {
  const [items, setItems] = useState<MenfessItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Form state
  const [to, setTo] = useState('');
  const [category, setCategory] = useState<MenfessCategory>('Confess');
  const [message, setMessage] = useState('');
  const [song, setSong] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [igStatus, setIgStatus] = useState<Record<string, string>>({});

  async function fetchMenfess(cat = activeCategory, q = searchQuery) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (cat && cat !== 'All') params.set('category', cat);
      if (q.trim()) params.set('q', q.trim());
      const res = await fetch(`/api/menfess?${params.toString()}`);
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (message.trim().length < 3) {
      setError('Pesan minimal 3 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/menfess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, category, message, song }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Gagal mengirim menfess.');
        return;
      }
      setTo('');
      setMessage('');
      setSong('');
      setItems((prev) => [data.item, ...prev]);
    } catch {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLike(id: string) {
    if (likedIds[id]) return;
    setLikedIds((prev) => ({ ...prev, [id]: true }));
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, likes: item.likes + 1 } : item
      )
    );

    try {
      await fetch(`/api/menfess/${id}/like`, { method: 'POST' });
    } catch {
      // Revert if failed
    }
  }

  async function handlePublishIg(id: string) {
    setPublishingId(id);
    setIgStatus((prev) => ({ ...prev, [id]: 'Mengirim ke IG Story...' }));
    try {
      const res = await fetch(`/api/menfess/${id}/publish-ig`, {
        method: 'POST',
      });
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

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-rose-500/30">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {/* Header */}
        <header className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3.5 py-1 text-xs font-medium text-zinc-300">
            <Sparkles className="h-3.5 w-3.5 text-rose-400" />
            100% Anonim &amp; Tanpa Login
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Menfess &amp; Confess Board
          </h1>
          <p className="mt-2 text-sm text-zinc-400 sm:text-base">
            Kirim pesan rahasia, mention seseorang, atau curhat secara anonim.
          </p>
        </header>

        {/* Form Kirim Menfess */}
        <section className="mb-8 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 shadow-xl backdrop-blur sm:p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-zinc-200">
            <MessageSquarePlus className="h-4 w-4 text-rose-400" />
            Tulis Menfess Baru
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Untuk / Mention (opsional)
                </label>
                <input
                  type="text"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  maxLength={60}
                  placeholder="cth: @budi, Anak 12A, Kamu..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-rose-500/60"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Lagu / Mood (opsional)
                </label>
                <input
                  type="text"
                  value={song}
                  onChange={(e) => setSong(e.target.value)}
                  maxLength={80}
                  placeholder="cth: Nadin Amizah - Bertaut"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-rose-500/60"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                Kategori
              </label>
              <div className="flex flex-wrap gap-2">
                {MENFESS_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      category === cat
                        ? CATEGORY_COLORS[cat]
                        : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-medium text-zinc-400">Pesan</label>
                <span className="text-zinc-500">{message.length}/500</span>
              </div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={500}
                rows={3}
                required
                placeholder="Tulis pesanmu di sini..."
                className="w-full resize-none rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-rose-500/60"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-400">{error}</p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Mengirim...' : 'Kirim Anonim'}
              </button>
            </div>
          </form>
        </section>

        {/* Filter & Search */}
        <section className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {['All', ...MENFESS_CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeCategory === cat
                    ? 'bg-zinc-100 text-zinc-900'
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
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/70 py-1.5 pl-8 pr-3 text-xs text-zinc-200 placeholder-zinc-500 outline-none focus:border-zinc-700 sm:w-52"
            />
          </form>
        </section>

        {/* Feed */}
        <section className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-8 text-center text-sm text-zinc-500">
              Memuat menfess...
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-8 text-center text-sm text-zinc-500">
              Belum ada menfess yang cocok. Jadilah yang pertama mengirim!
            </div>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-5 transition hover:border-zinc-700/80"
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
                      <UserCheck className="h-3.5 w-3.5 text-zinc-500" />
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
                      <Music className="h-3.5 w-3.5 text-rose-400" />
                      <span>{item.song}</span>
                    </div>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-1.5">
                    <a
                      href={`/api/menfess/${item.id}/story`}
                      download={`menfess-${item.id}.png`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200"
                    >
                      <Download className="h-3.5 w-3.5" />
                      IG Story
                    </a>

                    <button
                      type="button"
                      onClick={() => handlePublishIg(item.id)}
                      disabled={publishingId === item.id}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-pink-400 disabled:opacity-50"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      {publishingId === item.id ? 'Posting...' : 'Post IG'}
                    </button>

                    <button
                      onClick={() => handleLike(item.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                        likedIds[item.id]
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'text-zinc-400 hover:bg-zinc-800 hover:text-rose-400'
                      }`}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          likedIds[item.id] ? 'fill-rose-400' : ''
                        }`}
                      />
                      {item.likes}
                    </button>
                  </div>
                </div>

                {igStatus[item.id] && (
                  <p className="mt-2 text-right text-[11px] text-zinc-400">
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

