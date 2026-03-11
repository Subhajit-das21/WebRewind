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
  available: boolean;
  url?: string;
  timestamp?: string;
  actualYear?: number;
  message?: string;
}

export async function fetchWaybackSnapshot(url: string, year: number): Promise<WaybackResult> {
  const timestamp = `${year}0101`; // Start of the year as a default target as requested
  const apiUrl = `https://archive.org/wayback/available?url=${encodeURIComponent(url)}&timestamp=${timestamp}`;
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(apiUrl, { 
      signal: controller.signal,
      next: { revalidate: 86400 } 
    });
    
    clearTimeout(timeoutId);

    if (!res.ok) {
        return { available: false, message: "Wayback API responded with an error" };
    }
    
    const data = await res.json() as WaybackSnapshot;
    const snapshot = data?.archived_snapshots?.closest;
    
    if (!snapshot || !snapshot.available) {
      // CDX Fallback to find nearest snapshot
      try {
        const cdxController = new AbortController();
        const cdxTimeoutId = setTimeout(() => cdxController.abort(), 8000);
        
        const fallbackRes = await fetch(
          `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(url)}&limit=1&output=json`,
          { signal: cdxController.signal }
        );
        clearTimeout(cdxTimeoutId);
        
        if (fallbackRes.ok) {
          const fallbackData = await fallbackRes.json();
          if (fallbackData && fallbackData.length > 1) {
            const fallbackStamp = fallbackData[1][1]; // Timestamp is the second element of the second row
            const fallbackYear = parseInt(fallbackStamp.substring(0, 4), 10);
            const snapshotUrl = `https://web.archive.org/web/${fallbackStamp}if_/${url}`;
            
            return {
              available: true,
              url: snapshotUrl,
              timestamp: fallbackStamp,
              actualYear: fallbackYear
            };
          }
        }
      } catch (cdxErr) {
        console.error("CDX fallback fetch error:", cdxErr);
      }

      return { 
        available: false, 
        message: "No snapshot available for this year" 
      };
    }

    const originalUrl = snapshot.url;
    const actualStamp = snapshot.timestamp;
    const actualYear = parseInt(actualStamp.substring(0, 4), 10);
    
    // We append "if_" to the timestamp to render the snapshot without the Wayback Machine header toolbar when placed in an iframe.
    const match = originalUrl.match(/web\/(\d+)\//);
    let finalUrl = originalUrl;
    if (match && match[1]) {
      finalUrl = originalUrl.replace(`web/${match[1]}/`, `web/${match[1]}if_/`);
    }
    
    return { 
      available: true, 
      url: finalUrl, 
      timestamp: actualStamp,
      actualYear 
    };
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') {
      console.error("Wayback fetch timeout");
    } else {
      console.error("Failed fetching wayback snapshot", e);
    }
    return { available: false, message: "Failed to fetch snapshot due to network or timeout error" };
  }
}
