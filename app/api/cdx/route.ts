import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const urlParam = searchParams.get('url');

  if (!urlParam) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  const cleanUrl = urlParam.replace(/^https?:\/\//, '').replace(/\/$/, '');

  try {
    const fetchCdx = async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        const res = await fetch(
          `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(cleanUrl)}&output=json&fl=timestamp&collapse=year`,
          { signal: controller.signal }
        );
        clearTimeout(timeoutId);
        return res;
      } catch (e) {
        clearTimeout(timeoutId);
        throw e;
      }
    };

    let res;
    try {
      res = await fetchCdx();
      if (!res.ok) throw new Error('First attempt failed');
    } catch (e) {
      console.log('CDX request failed, retrying once...', e);
      // Retry once
      res = await fetchCdx();
      if (!res.ok) throw new Error('Retry failed to fetch CDX');
    }
    
    const data = await res.json() as string[][];
    if (!data || data.length < 2) {
      return NextResponse.json({ years: [] });
    }

    // Skip the first row (header) and extract the year from the timestamp
    // With collapse=year, the results will naturally be exactly one row per year
    const years = data.slice(1).map(row => parseInt(row[0].substring(0, 4), 10));
    
    // Filter reasonable boundaries (Internet Archive started in 1996)
    const validYears = years.filter(y => y >= 1996 && y <= new Date().getFullYear());
    const uniqueYears = Array.from(new Set(validYears)).sort((a, b) => a - b);

    return NextResponse.json({ years: uniqueYears });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error("CDX Fetch Timeout");
    } else {
      console.error("CDX Fetch Error:", error);
    }
    return NextResponse.json({ years: [] });
  }
}
