import { NextRequest, NextResponse } from 'next/server';

const CODE_RE = /^[A-Za-z0-9]{3,16}$/;

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code') ?? '';
  if (!CODE_RE.test(code)) {
    return NextResponse.json({ error: 'Invalid audio code' }, { status: 400 });
  }

  const targetUrl = `https://shiavoice.com/stream-${code}`;
  const headers: Record<string, string> = {
    'User-Agent': 'Mozilla/5.0',
    Referer: 'https://shiavoice.com/',
  };

  const range = req.headers.get('range');
  if (range) {
    headers.Range = range;
  }

  try {
    const upstream = await fetch(targetUrl, {
      headers,
      redirect: 'follow',
    });

    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json(
        { error: 'Upstream audio stream unavailable' },
        { status: upstream.status }
      );
    }

    const resHeaders = new Headers();
    resHeaders.set(
      'Content-Type',
      upstream.headers.get('content-type') || 'audio/mpeg'
    );
    resHeaders.set('Accept-Ranges', 'bytes');

    const contentLength = upstream.headers.get('content-length');
    if (contentLength) resHeaders.set('Content-Length', contentLength);

    const contentRange = upstream.headers.get('content-range');
    if (contentRange) resHeaders.set('Content-Range', contentRange);

    resHeaders.set('Cache-Control', 'public, max-age=3600');

    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: resHeaders,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to proxy audio stream' },
      { status: 502 }
    );
  }
}
