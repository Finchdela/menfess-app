'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Atom,
  CheckCircle2,
  Lock,
  MessageSquarePlus,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { MENFESS_CATEGORIES, MenfessCategory } from '@/lib/types';

const CATEGORY_COLORS: Record<MenfessCategory, string> = {
  Confess: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  Menfess: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  Mention: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Curhat: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  Random: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export default function HomePage() {
  const [to, setTo] = useState('');
  const [category, setCategory] = useState<MenfessCategory>('Confess');
  const [message, setMessage] = useState('');
  const [song, setSong] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSentSuccess(false);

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
      setSentSuccess(true);
    } catch {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-zinc-950 text-zinc-100 selection:bg-cyan-500/30">
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        {/* Header */}
        <header className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-medium text-cyan-300">
            <Atom className="h-3.5 w-3.5" />
            SaintekFess • 100% Anonim
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Kirim Menfess Saintek
          </h1>
          <p className="mt-2 text-sm text-zinc-400 sm:text-base">
            Sampaikan confess, mention, atau curhat anak Saintek secara rahasia.
            Pesan hanya dapat dilihat oleh admin untuk dipost.
          </p>
        </header>

        {/* Form Kirim Menfess */}
        <section className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-5 shadow-2xl backdrop-blur sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <MessageSquarePlus className="h-4 w-4 text-cyan-400" />
              Tulis Pesan Rahasia
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Identitas aman
            </span>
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
                  placeholder="cth: Anak TI, @budi, Lab Kimia..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-cyan-500/60"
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
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-cyan-500/60"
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
                rows={4}
                required
                placeholder="Tulis pesanmu di sini..."
                className="w-full resize-none rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none transition focus:border-cyan-500/60"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-400">{error}</p>
            )}

            {sentSuccess && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Menfess kamu berhasil terkirim secara anonim!
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Mengirim...' : 'Kirim Anonim'}
              </button>
            </div>
          </form>
        </section>
      </div>

      {/* Footer with Admin Login Link */}
      <footer className="border-t border-zinc-900 py-5 text-center">
        <Link
          href="/login?redirect=/admin"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-cyan-400"
        >
          <Lock className="h-3 w-3" />
          Admin Login
        </Link>
      </footer>
    </div>
  );
}
