import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { getMenfessById } from '@/lib/store';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await context.params;
  const item = await getMenfessById(id);

  if (!item) {
    return NextResponse.json(
      { error: 'Menfess tidak ditemukan.' },
      { status: 404 }
    );
  }

  const igUserId = process.env.IG_USER_ID;
  const igAccessToken = process.env.IG_ACCESS_TOKEN;

  if (!igUserId || !igAccessToken) {
    return NextResponse.json(
      {
        error:
          'IG_USER_ID atau IG_ACCESS_TOKEN belum diatur di environment variable.',
      },
      { status: 400 }
    );
  }

  const origin = new URL(request.url).origin;
  const imageUrl = `${origin}/api/menfess/${id}/story`;

  // Step 1: Create IG Story media container
  const createParams = new URLSearchParams({
    image_url: imageUrl,
    media_type: 'STORIES',
    access_token: igAccessToken,
  });

  const createRes = await fetch(
    `https://graph.facebook.com/v21.0/${igUserId}/media?${createParams.toString()}`,
    { method: 'POST' }
  );
  const createData = await createRes.json();

  if (!createRes.ok || !createData.id) {
    return NextResponse.json(
      {
        error:
          createData?.error?.message ||
          'Gagal membuat media container di Instagram.',
      },
      { status: 502 }
    );
  }

  // Step 2: Publish IG Story
  const publishParams = new URLSearchParams({
    creation_id: createData.id,
    access_token: igAccessToken,
  });

  const publishRes = await fetch(
    `https://graph.facebook.com/v21.0/${igUserId}/media_publish?${publishParams.toString()}`,
    { method: 'POST' }
  );
  const publishData = await publishRes.json();

  if (!publishRes.ok || !publishData.id) {
    return NextResponse.json(
      {
        error:
          publishData?.error?.message ||
          'Gagal mempublish Story ke Instagram.',
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    success: true,
    storyId: publishData.id,
  });
}


