'use client'

import { useQuery } from '@tanstack/react-query'
import { ExternalLink, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SnapshotViewerProps {
  url: string;
  initialYear: number;
}

export function SnapshotViewer({ url, initialYear }: SnapshotViewerProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['snapshot', url, initialYear],
    queryFn: async () => {
      const res = await fetch(`/api/wayback?url=${encodeURIComponent(url)}&year=${initialYear}`);
      // Only throw if it's a massive failure (not a 404 available: false)
      if (!res.ok && res.status !== 404) throw new Error('Failed to fetch snapshot');
      return res.json() as Promise<{ available: boolean; snapshotUrl?: string; source?: string; actualYear?: number; message?: string }>;
    },
  })

  // ... (keep the loading state the same)
  if (isLoading) {
    return (
      <div className="flex-1 w-full h-full flex flex-col items-center justify-center space-y-6 bg-black/20 text-center p-6">
        <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mx-auto" />
        <div className="space-y-2">
          <p className="text-white text-xl animate-pulse font-medium">Calibrating time coordinates for {initialYear}...</p>
          <p className="text-neutral-500 text-sm">Querying the Internet Archive</p>
        </div>
      </div>
    )
  }

  if (isError || !data || !data.available || !data.snapshotUrl) {
    return (
      <div className="flex-1 w-full h-full flex flex-col items-center justify-center space-y-6 text-center p-6 bg-black/20">
        <AlertCircle className="w-16 h-16 text-neutral-500 mx-auto" />
        <h3 className="text-3xl font-semibold text-white">Snapshot not found</h3>
        <p className="text-neutral-400 max-w-md text-lg">
          {data?.message || "No archived snapshot available for this year."}
        </p>
        <a href={`https://web.archive.org/web/*/${url}`} target="_blank" rel="noreferrer" className="mt-4">
          <Button variant="outline" className="gap-2 bg-indigo-500/10 border-indigo-500/50 text-indigo-300 hover:bg-indigo-500/20">
            <ExternalLink className="w-4 h-4" />
            Open on Wayback Machine
          </Button>
        </a>
      </div>
    )
  }

  return (
    <div className="flex-1 w-full h-full relative group bg-white">
      {/* Floating Action Bar */}
      <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <a href={data.snapshotUrl} target="_blank" rel="noreferrer">
          <Button variant="ghost" size="sm" className="gap-2 text-white bg-black/60 backdrop-blur-md hover:bg-white/10 hover:text-white border border-white/10 shadow-xl">
            <ExternalLink className="w-4 h-4" />
            Open in Wayback Machine
          </Button>
        </a>

        {data.actualYear && data.actualYear !== initialYear && (
          <div className="bg-orange-500/20 backdrop-blur-md border border-orange-500/30 text-orange-200 text-xs px-3 py-2 rounded-lg shadow-xl max-w-xs text-right">
            No exact snapshot for {initialYear}. Showing closest available version from {data.actualYear}.
          </div>
        )}
      </div>
      
      <iframe
        src={data.snapshotUrl}
        className="w-full h-full border-0"
        sandbox="allow-same-origin allow-scripts allow-forms"
        title={`Snapshot of ${url} from ${initialYear}`}
      />
    </div>
  )
}
