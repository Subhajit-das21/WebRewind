'use client'

import { useState } from 'react'
import { SnapshotViewer } from '@/components/SnapshotViewer'
import { TimelineSlider } from '@/components/TimelineSlider'
import { EvolutionAnalysis } from '@/components/EvolutionAnalysis'
import { ComparisonView } from '@/components/ComparisonView'
import { Button } from '@/components/ui/button'

interface PageProps {
  params: {
    site: string;
    year: string;
  }
}

export default function TimeTravelPage({ params }: PageProps) {
  const decodedSite = decodeURIComponent(params.site);
  const currentYear = parseInt(params.year, 10);
  
  const [isComparing, setIsComparing] = useState(false);
  const [compareYear] = useState(currentYear - 5 > 1996 ? currentYear - 5 : 1996);

  return (
    <main className="min-h-screen flex flex-col bg-background">
      {/* Top Navigation / Controls */}
      <header className="h-20 border-b border-white/5 bg-black/50 backdrop-blur-md flex flex-col justify-center px-6 relative z-10 shrink-0">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-3 items-center">
          <div className="flex justify-start">
            <Button 
              variant="ghost" 
              className="text-neutral-400 hover:text-white"
              onClick={() => window.history.back()}
            >
              ← Back
            </Button>
          </div>
          <div className="flex justify-center">
            <a href="/" className="text-xl font-bold text-glow hover:opacity-80 transition-opacity">
              WebRewind
            </a>
          </div>
          <div className="flex justify-end gap-2">
            <Button 
              variant="outline" 
              className={`gap-2 ${isComparing ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300' : 'bg-transparent text-white border-white/20'}`}
              onClick={() => setIsComparing(!isComparing)}
            >
              {isComparing ? 'Exit Comparison' : 'Compare Years'}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden relative p-4 lg:p-8">
        {isComparing ? (
          <ComparisonView url={decodedSite} yearA={currentYear} yearB={compareYear} />
        ) : (
          <div className="rounded-2xl overflow-hidden border border-white/10 w-full h-full shadow-2xl relative">
            <SnapshotViewer url={decodedSite} initialYear={currentYear} />
          </div>
        )}
      </div>

      {/* Bottom Timeline Controls */}
      <footer className="border-t border-white/5 bg-black/80 backdrop-blur-md flex flex-col items-center px-6 shrink-0 z-20 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <div className="max-w-5xl mx-auto w-full py-6">
          {/* Note: In a real advanced app, we'd have two sliders when comparing, or one slider controls the primary year while the compareYear is static */}
          {isComparing && (
             <div className="text-center text-sm text-indigo-300 mb-2">
               Currently comparing <strong>{currentYear}</strong> with <strong>{compareYear}</strong>. Try dragging the slider below to change the primary year!
             </div>
          )}
          <TimelineSlider url={decodedSite} currentYear={currentYear} />
        </div>
      </footer>

      {/* Extended Features Section (Scrollable below the fold) */}
      <section className="bg-background/50 border-t border-white/5 p-6 lg:p-12 z-20 relative">
        <div className="max-w-6xl mx-auto w-full">
           <EvolutionAnalysis site={decodedSite} />
        </div>
      </section>
    </main>
  )
}
