import { getSupabaseServerClient } from '@/lib/supabase/server'
import { GlassCard } from '@/components/ui/GlassCard'
import { Flame } from 'lucide-react'
import Link from 'next/link'

// NextJS caches by default; we can revalidate this component periodically
export const revalidate = 3600;

export async function TrendingSites() {
  const supabase = getSupabaseServerClient()
  
  const { data: sites } = await supabase
    .from('trending_sites')
    .select('site_url, search_count')
    .order('search_count', { ascending: false })
    .limit(6)
    
  // Fallbacks if db is empty during initial load
  const defaultSites = [
    { site_url: 'google.com', search_count: 1542 },
    { site_url: 'youtube.com', search_count: 984 },
    { site_url: 'apple.com', search_count: 850 },
    { site_url: 'amazon.com', search_count: 620 },
    { site_url: 'facebook.com', search_count: 532 },
    { site_url: 'yahoo.com', search_count: 410 },
  ]
  
  const displaySites = sites && sites.length > 0 ? sites : defaultSites

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center gap-2 text-neutral-400">
        <Flame className="w-5 h-5 text-orange-500" />
        <h2 className="text-lg font-medium">Trending Destinations</h2>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {displaySites.map((site) => (
          <Link href={`/${encodeURIComponent(site.site_url)}/2010`} key={site.site_url}>
            <GlassCard hoverEffect className="py-4 px-6 flex items-center justify-between group">
              <span className="font-medium text-neutral-200 group-hover:text-white transition-colors truncate max-w-[120px] md:max-w-[180px]">
                {site.site_url}
              </span>
              <span className="text-xs text-neutral-500 flex items-center gap-1">
                {site.search_count}
              </span>
            </GlassCard>
          </Link>
        ))}
      </div>
    </div>
  )
}
