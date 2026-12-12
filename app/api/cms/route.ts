import { NextResponse } from 'next/server';

const LOCKED_RESPONSE = {
  error: 'Direct CMS endpoint is disabled. Authenticated Cloud Firestore access is required.',
};

export async function GET() {
  return NextResponse.json(LOCKED_RESPONSE, {
    status: 403,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function POST() {
  return NextResponse.json(LOCKED_RESPONSE, {
    status: 403,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
