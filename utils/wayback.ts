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

export interface WaybackResult {
  url: string;
  actualYear: number;
}

export async function fetchWaybackSnapshot(url: string, year: number): Promise<WaybackResult | null> {
  const timestamp = `${year}0601`; // Middle of the year as a default target
  const apiUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(url)}&timestamp=${timestamp}`;
  
  try {
    const res = await fetch(apiUrl, { next: { revalidate: 86400 } });
    if (!res.ok) return null;
    
    const data = await res.json() as WaybackSnapshot;
    
    if (data.archived_snapshots?.closest?.available) {
      const originalUrl = data.archived_snapshots.closest.url;
      const actualStamp = data.archived_snapshots.closest.timestamp;
      const actualYear = parseInt(actualStamp.substring(0, 4), 10);
      
      const match = originalUrl.match(/web\/(\d+)\//);
      if (match && match[1]) {
        return {
          url: originalUrl.replace(`web/${match[1]}/`, `web/${match[1]}if_/`),
          actualYear
        };
      }
      
      return { url: originalUrl, actualYear };
    }
    
    return null;
  } catch (e) {
    console.error("Failed fetching wayback snapshot", e);
    return null;
  }
}
