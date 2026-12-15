import { NextRequest, NextResponse } from 'next/server';
import { likeMenfess } from '@/lib/store';

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const updated = await likeMenfess(id);

  if (!updated) {
    return NextResponse.json(
      { error: 'Menfess tidak ditemukan.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ item: updated });
}

