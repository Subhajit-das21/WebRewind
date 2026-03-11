import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const urlParam = searchParams.get('url');

  if (!urlParam) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  const cleanUrl = urlParam.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const site = `http://${cleanUrl}`;

  try {
    const currentYear = new Date().getFullYear();
    const allYears = Array.from({ length: currentYear - 1996 + 1 }, (_, i) => 1996 + i);

    const yearChecks = await Promise.all(allYears.map(async (y) => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000); // Fast fail per year

        const cdxUrl = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(site)}&from=${y}&to=${y}&limit=1&output=json&fl=timestamp`;
        const res = await fetch(cdxUrl, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (res.ok) {
          const text = await res.text();
          if (text) {
              try {
                  const data = JSON.parse(text);
                  if (data && data.length > 1) return y; // Has header + at least one timestamp
              } catch (e) { /* ignore parse error */ }
          }
        }
      } catch (e) { 
        // ignore individual year timeouts
      }
      return null;
    }));
    
    const validYears = yearChecks.filter((y): y is number => y !== null);

    return NextResponse.json({ years: validYears });
  } catch (error) {
    console.error("CDX Bulk Fetch Error:", error);
    return NextResponse.json({ years: [] });
  }
}
