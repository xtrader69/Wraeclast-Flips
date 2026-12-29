import { NextRequest, NextResponse } from 'next/server';

export const revalidate = 0;
const GGG_URL = 'https://web.poecdn.com/api/currency-exchange/poe2';

export async function GET(request: NextRequest) {
  const cursor = request.nextUrl.searchParams.get('cursor');
  const url = cursor ? `${GGG_URL}/${encodeURIComponent(cursor)}` : GGG_URL;
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'WraeclastFlips/1.0 (PoE2 currency research app)' },
      cache: 'no-store',
    });
    if (!response.ok) {
      return NextResponse.json({ error: `GGG currency history returned ${response.status}` }, { status: response.status });
    }
    const data = await response.json();
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    });
  } catch {
    return NextResponse.json({ error: 'Could not reach the official GGG currency exchange history service.' }, { status: 502 });
  }
}
