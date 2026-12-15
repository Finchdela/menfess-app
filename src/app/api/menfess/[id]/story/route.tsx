import { ImageResponse } from 'next/og';
import { NextRequest, NextResponse } from 'next/server';
import { listMenfess } from '@/lib/store';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const item = listMenfess().find((m) => m.id === id);

  if (!item) {
    return NextResponse.json(
      { error: 'Menfess tidak ditemukan.' },
      { status: 404 }
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '1080px',
          height: '1920px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '120px 88px',
          background:
            'linear-gradient(160deg, #09090b 0%, #18181b 50%, #2a1019 100%)',
          color: '#f4f4f5',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              fontSize: '32px',
              fontWeight: 700,
              color: '#fda4af',
            }}
          >
            <span>MENFESS ANONIM</span>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '12px 28px',
              borderRadius: '999px',
              backgroundColor: 'rgba(244, 63, 94, 0.18)',
              border: '2px solid rgba(244, 63, 94, 0.45)',
              color: '#fda4af',
              fontSize: '28px',
              fontWeight: 600,
            }}
          >
            {item.category}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '36px',
            padding: '72px',
            borderRadius: '48px',
            backgroundColor: 'rgba(24, 24, 27, 0.85)',
            border: '2px solid rgba(63, 63, 70, 0.7)',
          }}
        >
          <div
            style={{
              display: 'flex',
              fontSize: '34px',
              color: '#a1a1aa',
            }}
          >
            Untuk: <span style={{ color: '#ffffff', marginLeft: '12px', fontWeight: 700 }}>{item.to}</span>
          </div>

          <div
            style={{
              display: 'flex',
              fontSize: '52px',
              lineHeight: 1.45,
              color: '#f4f4f5',
              fontWeight: 500,
            }}
          >
            &ldquo;{item.message}&rdquo;
          </div>

          {item.song ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                marginTop: '12px',
                fontSize: '30px',
                color: '#fda4af',
              }}
            >
              <span>♪ {item.song}</span>
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            fontSize: '28px',
            color: '#71717a',
          }}
        >
          Kirim menfess kamu secara anonim
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
    }
  );
}
