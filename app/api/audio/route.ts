import { NextRequest, NextResponse } from 'next/server';

const CODE_RE = /^[A-Za-z0-9_-]{3,24}$/;
const RANGE_RE = /^bytes=\d{0,12}-\d{0,12}$/;
const ALLOWED_MEDIA_TYPES = ['audio/', 'application/octet-stream'];

function isSafeUpstreamHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    // Block literal IPv4/IPv6 private, loopback, and cloud metadata addresses
    if (
      /^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) ||
      host.startsWith('[') ||
      host.includes(':')
    ) {
      return false;
    }
    // Restrict initial and redirected stream hosts to shiavoice.com or its CDN subdomains
    return (
      host === 'shiavoice.com' ||
      host.endsWith('.shiavoice.com')
    );
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code') ?? '';
  if (!CODE_RE.test(code)) {
    return NextResponse.json({ error: 'Invalid audio code' }, { status: 400 });
  }

  const headers: Record<string, string> = {
    'User-Agent': 'Mozilla/5.0',
    Referer: 'https://shiavoice.com/',
  };

  const range = req.headers.get('range');
  if (range) {
    if (!RANGE_RE.test(range)) {
      return NextResponse.json({ error: 'Invalid range header' }, { status: 400 });
    }
    headers.Range = range;
  }

  try {
    let currentUrl = `https://shiavoice.com/stream-${code}`;
    let upstream: Response | null = null;

    for (let hop = 0; hop <= 3; hop += 1) {
      if (!isSafeUpstreamHttpsUrl(currentUrl)) {
        return NextResponse.json({ error: 'Disallowed upstream destination' }, { status: 400 });
      }
      const res = await fetch(currentUrl, {
        headers,
        redirect: 'manual',
        signal: AbortSignal.timeout(15000),
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) break;
        currentUrl = new URL(loc, currentUrl).toString();
        continue;
      }
      upstream = res;
      break;
    }

    if (!upstream) {
      return NextResponse.json(
        { error: 'Too many redirects from audio source' },
        { status: 502 }
      );
    }

    if (!upstream.ok && upstream.status !== 206) {
      return NextResponse.json(
        { error: 'Upstream audio stream unavailable' },
        { status: upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502 }
      );
    }

    const upstreamType = (upstream.headers.get('content-type') || 'audio/mpeg').toLowerCase();
    const isAllowedType = ALLOWED_MEDIA_TYPES.some((prefix) =>
      upstreamType.startsWith(prefix)
    );
    if (!isAllowedType) {
      return NextResponse.json(
        { error: 'Unexpected media content type' },
        { status: 502 }
      );
    }

    const resHeaders = new Headers();
    resHeaders.set('Content-Type', upstreamType);
    resHeaders.set('Accept-Ranges', 'bytes');
    resHeaders.set('X-Content-Type-Options', 'nosniff');

    const contentLength = upstream.headers.get('content-length');
    if (contentLength && /^\d+$/.test(contentLength)) {
      resHeaders.set('Content-Length', contentLength);
    }

    const contentRange = upstream.headers.get('content-range');
    if (contentRange) {
      resHeaders.set('Content-Range', contentRange);
    }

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
