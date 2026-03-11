export interface WaybackSnapshot {
  url: string;
  archived_snapshots: {
    closest?: {
      status: string;
      available: boolean;
      url: string;
      timestamp: string;
    }
  }
}

export async function fetchWaybackSnapshot(url: string, year: number): Promise<string | null> {
  const timestamp = `${year}0601`; // Middle of the year as a default target
  const apiUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(url)}&timestamp=${timestamp}`;
  
  try {
    const res = await fetch(apiUrl, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    
    const data = await res.json() as WaybackSnapshot;
    
    if (data.archived_snapshots?.closest?.available) {
      // The original URL returned by the API
      // E.g., http://web.archive.org/web/20060528020845/http://www.google.com/
      const originalUrl = data.archived_snapshots.closest.url;
      
      // We append "if_" to the timestamp to render the snapshot without the Wayback Machine header toolbar when placed in an iframe.
      // Extract the timestamp part which is after /web/ and before the target URL.
      const match = originalUrl.match(/web\/(\d+)\//);
      if (match && match[1]) {
        return originalUrl.replace(`web/${match[1]}/`, `web/${match[1]}if_/`);
      }
      
      return originalUrl; // Fallback
    }
    
    return null;
  } catch (e) {
    console.error("Failed fetching wayback snapshot", e);
    return null;
  }
}
