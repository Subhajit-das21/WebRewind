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
  const cleanUrl = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const site = `http://${cleanUrl}`;

  try {
    let exactSnapshot: WaybackResult | null = null;
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);

        // 1. Query CDX API for snapshots inside the year
        const cdxUrl = `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(site)}&from=${year}&to=${year}&output=json&fl=timestamp,original`;
        
        const res = await fetch(cdxUrl, { signal: controller.signal });
        clearTimeout(timeoutId);

        if (res.ok) {
            const text = await res.text();
            if (text) {
                try {
                    const data = JSON.parse(text);
                    if (data && data.length > 1) { // has header + at least one row
                        const timestamps = data.slice(1).map((row: any[]) => row[0]);
                        const index = Math.floor(timestamps.length / 2); // Middle snapshot
                        const midStamp = timestamps[index];
                        
                        const actualYear = parseInt(midStamp.substring(0, 4), 10);
                        const snapshotUrl = `https://web.archive.org/web/${midStamp}if_/${site}`;
                        
                        exactSnapshot = {
                            available: true,
                            url: snapshotUrl,
                            timestamp: midStamp,
                            actualYear
                        };
                    }
                } catch (e) { /* ignore parse error if empty */ }
            }
        }
    } catch (firstErr) {
        console.warn("First CDX request failed or timed out, proceeding to fallback", firstErr);
    }

    if (exactSnapshot) {
        return exactSnapshot;
    }
    
    // 2. If no snapshots exist for that year, fallback to nearest snapshot
    const fallbackController = new AbortController();
    const fallbackTimeoutId = setTimeout(() => fallbackController.abort(), 15000);
    const fallbackRes = await fetch(
        `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(site)}&limit=1&output=json&fl=timestamp`,
        { signal: fallbackController.signal }
    );
    clearTimeout(fallbackTimeoutId);
    
    if (fallbackRes.ok) {
        const text = await fallbackRes.text();
        if (text) {
            try {
                const fallbackData = JSON.parse(text);
                if (fallbackData && fallbackData.length > 1) {
                    const fallbackStamp = fallbackData[1][0]; 
                    const fallbackYear = parseInt(fallbackStamp.substring(0, 4), 10);
                    const snapshotUrl = `https://web.archive.org/web/${fallbackStamp}if_/${site}`;
                    
                    return {
                        available: true,
                        url: snapshotUrl,
                        timestamp: fallbackStamp,
                        actualYear: fallbackYear
                    };
                }
            } catch (e) { /* ignore parse error */ }
        }
    }

    return { available: false, message: "No snapshots available" };
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') {
      console.error("CDX fetch timeout");
    } else {
      console.error("Failed fetching snapshot", e);
    }
    return { available: false, message: "Failed to fetch snapshot due to network or timeout error" };
  }
}
