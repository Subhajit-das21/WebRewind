'use client'

import { useState, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Loader2, GripVertical } from 'lucide-react'

interface ComparisonViewProps {
  url: string;
  yearA: number;
  yearB: number;
}

export function ComparisonView({ url, yearA, yearB }: ComparisonViewProps) {
  const [dividerPosition, setDividerPosition] = useState(50)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [containerWidth, setContainerWidth] = useState(0)

  // Track container width for the inner iframe clipping
  useEffect(() => {
    if (containerRef.current) {
      setContainerWidth(containerRef.current.offsetWidth)
    }
    const handleResize = () => {
      if (containerRef.current) setContainerWidth(containerRef.current.offsetWidth)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const fetchSnapshot = async (year: number) => {
    const res = await fetch(`/api/wayback?url=${encodeURIComponent(url)}&year=${year}`);
    if (!res.ok) throw new Error('Failed');
    return res.json() as Promise<{ snapshotUrl: string }>;
  }

  const { data: dataA, isLoading: isLoadingA } = useQuery({
    queryKey: ['snapshot', url, yearA],
    queryFn: () => fetchSnapshot(yearA),
  })

  const { data: dataB, isLoading: isLoadingB } = useQuery({
    queryKey: ['snapshot', url, yearB],
    queryFn: () => fetchSnapshot(yearB),
  })

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    let clientX = 0;
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
    } else if ('clientX' in e) {
      clientX = (e as React.MouseEvent).clientX;
    }

    const rect = containerRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
    const percentage = (x / rect.width) * 100
    setDividerPosition(percentage)
  }

  const isLoading = isLoadingA || isLoadingB;

  if (isLoading) {
    return (
      <div className="w-full h-full min-h-[500px] flex flex-col items-center justify-center space-y-4 bg-black/20 rounded-2xl border border-white/10">
        <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
        <p className="text-white font-medium">Loading comparison snapshots...</p>
      </div>
    )
  }

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full min-h-[600px] bg-white rounded-2xl overflow-hidden border border-white/10 select-none"
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseUp={() => setIsDragging(false)}
      onTouchEnd={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
    >
      {/* Invisible overlay during drag to prevent iframe from eating mouse events */}
      {isDragging && <div className="absolute inset-0 z-30 cursor-col-resize" />}

      {/* Year B (Right / Bottom layer) */}
      <div className="absolute inset-0 w-full h-full">
        {dataB?.snapshotUrl && (
          <iframe src={dataB.snapshotUrl} className="w-full h-full border-0" />
        )}
        <div className="absolute top-4 right-4 bg-black/80 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-xl backdrop-blur-md z-10 border border-white/10">
          {yearB}
        </div>
      </div>

      {/* Year A (Left / Top layer) */}
      <div 
        className="absolute inset-y-0 left-0 h-full overflow-hidden border-r border-indigo-500/50 shadow-[5px_0_15px_-5px_rgba(0,0,0,0.5)] z-20" 
        style={{ width: `${dividerPosition}%` }}
      >
        {dataA?.snapshotUrl && (
          <iframe 
            src={dataA.snapshotUrl} 
            className="h-full border-0 absolute top-0 left-0" 
            style={{ width: containerWidth ? `${containerWidth}px` : '100vw' }} 
          />
        )}
        <div className="absolute top-4 left-4 bg-black/80 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-xl backdrop-blur-md z-10 border border-white/10">
          {yearA}
        </div>
      </div>

      {/* Draggable Divider Handle */}
      <div 
        className="absolute inset-y-0 w-0.5 bg-indigo-500 flex items-center justify-center cursor-col-resize z-40 group hover:w-1 transition-all"
        style={{ left: `calc(${dividerPosition}% - 1px)` }}
        onMouseDown={() => setIsDragging(true)}
        onTouchStart={() => setIsDragging(true)}
      >
        <div className="w-10 h-10 bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.6)] transform -translate-x-[18px] group-hover:scale-110 transition-transform">
          <GripVertical className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}
