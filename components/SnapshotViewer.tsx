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
      if (!res.ok) throw new Error('Failed to fetch snapshot');
      return res.json() as Promise<{ snapshotUrl: string; source: string, actualYear?: number }>;
    },
  })

  if (isLoading) {
    return (
      <div className="flex-1 w-full h-full flex flex-col items-center justify-center space-y-6 bg-black/20">
        <Loader2 className="w-12 h-12 text-indigo-400 animate-spin" />
        <div className="space-y-2 text-center">
          <p className="text-white text-xl animate-pulse font-medium">Calibrating time coordinates for {initialYear}...</p>
          <p className="text-neutral-500 text-sm">Querying the Internet Archive</p>
        </div>
      </div>
    )
  }

  if (isError || !data?.snapshotUrl) {
    return (
      <div className="flex-1 w-full h-full flex flex-col items-center justify-center space-y-4 text-center p-6 bg-black/20">
        <AlertCircle className="w-16 h-16 text-neutral-500 mb-4" />
        <h3 className="text-3xl font-semibold text-white">Snapshot not found</h3>
        <p className="text-neutral-400 max-w-md text-lg">
          We couldn&apos;t find a preserved snapshot for this website in {initialYear}. Try zooming into a different year on the timeline.
        </p>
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
