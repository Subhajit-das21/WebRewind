'use client'

import { useState } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useQuery } from '@tanstack/react-query'
import { Gift, Loader2 } from 'lucide-react'

const SITES = ['google.com', 'youtube.com', 'amazon.com', 'facebook.com']

function SitePreview({ site, year }: { site: string; year: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ['snapshot', site, year],
    queryFn: async () => {
      const res = await fetch(`/api/wayback?url=${site}&year=${year}`)
      if (!res.ok) throw new Error('Failed')
      const json = await res.json()
      return { snapshotUrl: json.snapshotUrl }
    },
    enabled: !!year
  })

  return (
    <GlassCard hoverEffect className="overflow-hidden h-48 relative group flex flex-col p-0">
      <div className="absolute top-2 left-2 z-10 bg-black/80 text-white px-2 py-1 rounded text-xs font-semibold backdrop-blur-md border border-white/10">
        {site}
      </div>
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center bg-black/20">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
        </div>
      ) : data?.snapshotUrl ? (
        <div className="w-full h-full overflow-hidden relative bg-white">
          <iframe 
            src={data.snapshotUrl} 
            className="absolute top-0 left-0 w-[1000px] h-[800px] border-0 transform scale-[0.35] md:scale-[0.3] origin-top-left pointer-events-none"
            sandbox="allow-same-origin allow-scripts"
          />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-neutral-500 text-sm bg-black/20">
          No snapshot found
        </div>
      )}
    </GlassCard>
  )
}

export function BirthYearMode() {
  const [yearStr, setYearStr] = useState('')
  const [submittedYear, setSubmittedYear] = useState<number | null>(null)

  const handleDisplay = (e: React.FormEvent) => {
    e.preventDefault()
    const y = parseInt(yearStr, 10)
    if (y > 1990 && y <= new Date().getFullYear()) {
      setSubmittedYear(y)
    }
  }

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto">
      <div className="flex flex-col items-center justify-center space-y-2">
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-medium mb-2">
          <Gift className="w-4 h-4" />
          <span>Birth Year Mode</span>
        </div>
        <h2 className="text-3xl font-bold text-white">What did the web look like when you were born?</h2>
      </div>

      <form onSubmit={handleDisplay} className="flex max-w-md mx-auto gap-2">
        <Input 
          type="number" 
          placeholder="e.g. 1998" 
          className="bg-black/50 backdrop-blur border-white/10 text-white h-12 text-lg text-center"
          value={yearStr}
          onChange={(e) => setYearStr(e.target.value)}
          min={1996}
          max={new Date().getFullYear()}
        />
        <Button type="submit" className="h-12 px-8 bg-indigo-600 hover:bg-indigo-700 text-white text-lg rounded-xl transition-all shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:shadow-[0_0_25px_rgba(79,70,229,0.7)]">
          Reveal
        </Button>
      </form>

      {submittedYear && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pt-8 border-t border-white/5">
          {SITES.map(site => (
            <SitePreview key={site} site={site} year={submittedYear} />
          ))}
        </div>
      )}
    </div>
  )
}
