import { SnapshotViewer } from '@/components/SnapshotViewer'
import { TimelineSlider } from '@/components/TimelineSlider'
import { EvolutionAnalysis } from '@/components/EvolutionAnalysis'

interface PageProps {
  params: {
    site: string;
    year: string;
  }
}

export default function TimeTravelPage({ params }: PageProps) {
  const decodedSite = decodeURIComponent(params.site);
  const currentYear = parseInt(params.year, 10);

  return (
    <main className="min-h-screen flex flex-col bg-background">
      {/* Top Navigation / Controls */}
      <header className="h-20 border-b border-white/5 bg-black/50 backdrop-blur-md flex flex-col justify-center px-6 relative z-10 shrink-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-glow">
              <span className="text-neutral-400 font-normal">Traveling to:</span> {decodedSite}
            </h1>
          </div>
          <div className="hidden md:block">
            {/* Share or other actions could go here */}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden relative">
        <SnapshotViewer url={decodedSite} initialYear={currentYear} />
      </div>

      {/* Bottom Timeline Controls */}
      <footer className="border-t border-white/5 bg-black/80 backdrop-blur-md flex flex-col items-center px-6 shrink-0 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <div className="max-w-5xl mx-auto w-full py-6">
          <TimelineSlider url={decodedSite} currentYear={currentYear} />
        </div>
      </footer>

      {/* Extended Features Section (Scrollable below the fold) */}
      <section className="min-h-[40vh] bg-background/50 border-t border-white/5 p-6 lg:p-12 z-20 relative">
        <div className="max-w-6xl mx-auto w-full">
           <EvolutionAnalysis site={decodedSite} />
        </div>
      </section>
    </main>
  )
}
