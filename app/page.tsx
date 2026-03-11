import { SearchBar } from "@/components/SearchBar"
import { TrendingSites } from "@/components/TrendingSites"
import { BirthYearMode } from "@/components/BirthYearMode"
import { Clock } from "lucide-react"

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 lg:p-24 relative overflow-hidden">
      {/* Deep Cyberpunk Ambient Lighting */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[140px] -z-10 pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-cyan-600/10 rounded-full blur-[140px] -z-10 pointer-events-none mix-blend-screen" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-900/10 rounded-full blur-[160px] -z-10 pointer-events-none" />

      <div className="max-w-4xl w-full space-y-12 text-center z-10 mt-10">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-sm font-medium mb-4 backdrop-blur-md">
            <Clock className="w-4 h-4" />
            <span>The Internet Time Machine</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mt-4 text-glow">
            Travel Through <span className="text-gradient">Internet History</span>
          </h1>
          <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto">
            Explore how any website looked years ago. Enter a URL to start your journey.
          </p>
        </div>

        <SearchBar />

        <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
          <span className="text-sm text-neutral-500 mr-2">Try:</span>
          {['google.com', 'youtube.com', 'amazon.com', 'reddit.com'].map((site) => (
            <a
              key={site}
              href={`/${site}/${new Date().getFullYear()}`}
              className="text-xs font-medium px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-neutral-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              {site}
            </a>
          ))}
        </div>

        <div className="pt-20">
          <TrendingSites />
        </div>

        <div className="pt-24 pb-12">
          <BirthYearMode />
        </div>
      </div>
    </main>
  )
}
