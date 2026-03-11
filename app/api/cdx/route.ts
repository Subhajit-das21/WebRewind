import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const urlParam = searchParams.get('url');

  if (!urlParam) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  const cleanUrl = urlParam.replace(/^https?:\/\//, '').replace(/\/$/, '');

  try {
    const res = await fetch(`https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(cleanUrl)}&output=json&fl=timestamp&collapse=timestamp:4`, { next: { revalidate: 86400 } });
    if (!res.ok) throw new Error('Failed to fetch CDX');
    
    const data = await res.json() as string[][];
    if (!data || data.length < 2) {
      return NextResponse.json({ years: [] });
    }

    // Skip the first row (header) and extract the year from the timestamp
    const years = data.slice(1).map(row => parseInt(row[0].substring(0, 4), 10));
    // Filter reasonable boundaries (Internet Archive started in 1996)
    const validYears = years.filter(y => y >= 1996 && y <= new Date().getFullYear());
    const uniqueYears = Array.from(new Set(validYears)).sort((a, b) => a - b);

    return NextResponse.json({ years: uniqueYears });
  } catch (error) {
    console.error("CDX Fetch Error:", error);
    return NextResponse.json({ years: [] });
  }
}
