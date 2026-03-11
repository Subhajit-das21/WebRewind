import { SearchBar } from "@/components/SearchBar"
import { TrendingSites } from "@/components/TrendingSites"
import { BirthYearMode } from "@/components/BirthYearMode"
import { Clock } from "lucide-react"

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 lg:p-24 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/20 rounded-full blur-[120px] -z-10 pointer-events-none" />

      <div className="max-w-4xl w-full space-y-12 text-center z-10 mt-10">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-sm font-medium mb-4 backdrop-blur-md">
            <Clock className="w-4 h-4" />
            <span>The Internet Time Machine</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mt-4 text-glow">
            Experience the <span className="text-gradient">Past</span>
          </h1>
          <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto">
            Travel back in time and explore how your favorite websites looked years ago. Enter a URL to start your journey.
          </p>
        </div>

        <SearchBar />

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
