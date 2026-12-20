import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { createMenfess, listMenfess } from '@/lib/store';
import { MENFESS_CATEGORIES, MenfessCategory } from '@/lib/types';

export async function GET(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') ?? undefined;
  const q = searchParams.get('q') ?? undefined;

  const items = await listMenfess(category, q);
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const to = typeof body.to === 'string' ? body.to.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const song = typeof body.song === 'string' ? body.song.trim() : undefined;
    const category = body.category as MenfessCategory;

    if (!MENFESS_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: 'Kategori tidak valid.' },
        { status: 400 }
      );
    }

    if (!message || message.length < 3) {
      return NextResponse.json(
        { error: 'Pesan minimal 3 karakter.' },
        { status: 400 }
      );
    }

    if (message.length > 500) {
      return NextResponse.json(
        { error: 'Pesan maksimal 500 karakter.' },
        { status: 400 }
      );
    }

    const item = await createMenfess({ to, category, message, song });
    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses permintaan.' },
      { status: 400 }
    );
  }
}


