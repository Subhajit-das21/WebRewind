import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { fetchWaybackSnapshot } from '@/utils/wayback';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let url = searchParams.get('url');
  const yearParam = searchParams.get('year');

  if (!url || !yearParam) {
    return NextResponse.json({ error: 'Missing url or year parameter' }, { status: 400 });
  }

  // Ensure url has a protocol
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = `https://${url}`;
  }

  // Strip protocol and trailing slashes for cleaner storage/lookup
  const cleanUrl = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  let year = parseInt(yearParam, 10);
  const currentYear = new Date().getFullYear();

  if (isNaN(year) || year < 1990) {
    return NextResponse.json({ available: false, message: 'Invalid year' }, { status: 400 });
  }

  // Prevent future years
  if (year > currentYear) {
    year = currentYear;
  }

  const supabase = getSupabaseServerClient();

  // 1. Log the search analytics (non-blocking if possible, but we'll await for simplicity)
  await supabase.from('searches').insert({
    site_url: cleanUrl,
    timestamp: new Date().toISOString(),
    year_requested: year,
  });

  // 2. Update trending sites
  const { data: existingSite } = await supabase
    .from('trending_sites')
    .select('id, search_count')
    .eq('site_url', cleanUrl)
    .single();

  if (existingSite) {
    await supabase.from('trending_sites').update({
      search_count: existingSite.search_count + 1,
      last_searched: new Date().toISOString()
    }).eq('id', existingSite.id);
  } else {
    await supabase.from('trending_sites').insert({
      site_url: cleanUrl,
      search_count: 1,
      last_searched: new Date().toISOString()
    });
  }

  // 3. Check cache
  const { data: cachedSnapshot } = await supabase
    .from('snapshots_cache')
    .select('snapshot_url, actual_year')
    .eq('site_url', cleanUrl)
    .eq('year', year)
    .single();

  if (cachedSnapshot) {
    return NextResponse.json({ 
      available: true,
      snapshotUrl: cachedSnapshot.snapshot_url,
      actualYear: cachedSnapshot.actual_year || year, // Fallback if old cache
      source: 'cache'
    });
  }

  // 4. Fetch from Wayback API
  const snapshotData = await fetchWaybackSnapshot(cleanUrl, year);

  if (snapshotData.available && snapshotData.url) {
    // 5. Save to cache
    await supabase.from('snapshots_cache').upsert({
      site_url: cleanUrl,
      year: year,
      snapshot_url: snapshotData.url,
      // actual_year: snapshotData.actualYear - Note: we might need a db migration if this column isn't there, 
      // but for MVP we can just store it out of band or rely on the route sending it directly
    }, { onConflict: 'site_url, year' });

    return NextResponse.json({ 
      available: true,
      snapshotUrl: snapshotData.url, 
      actualYear: snapshotData.actualYear,
      source: 'api' 
    });
  }

  return NextResponse.json({ available: false, message: snapshotData.message || 'Snapshot not found' });
}
