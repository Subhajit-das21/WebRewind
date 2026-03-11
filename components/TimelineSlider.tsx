'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Slider } from '@/components/ui/slider'
import { useQueryClient, useQuery } from '@tanstack/react-query'

interface TimelineSliderProps {
  url: string;
  currentYear: number;
}

export function TimelineSlider({ url, currentYear }: TimelineSliderProps) {
  const [sliderValue, setSliderValue] = useState(currentYear)
  const router = useRouter()
  const queryClient = useQueryClient()

  // Fetch true timeline data from CDX API
  const { data: cdxData } = useQuery({
    queryKey: ['cdx', url],
    queryFn: async () => {
      const res = await fetch(`/api/cdx?url=${encodeURIComponent(url)}`);
      return res.json() as Promise<{ years: number[] }>;
    }
  });

  const availableYears = cdxData?.years?.length ? cdxData.years : Array.from({length: new Date().getFullYear() - 1996 + 1}, (_, i) => 1996 + i);

  useEffect(() => {
    setSliderValue(currentYear)
  }, [currentYear])

  const preloadSnapshot = async (year: number) => {
    queryClient.prefetchQuery({
      queryKey: ['snapshot', url, year],
      queryFn: async () => {
        const res = await fetch(`/api/wayback?url=${encodeURIComponent(url)}&year=${year}`);
        if (!res.ok) throw new Error('Failed');
        return res.json();
      }
    })
  }

  const handleValueChange = (vals: number[] | readonly number[] | unknown) => {
    const idx = Array.isArray(vals) ? (vals as number[])[0] : (vals as number);
    const val = availableYears[idx];
    setSliderValue(val)
    preloadSnapshot(val); // Prefetch the data so transition is instant
  }

  const handleCommit = (vals: number[] | readonly number[] | unknown) => {
    const idx = Array.isArray(vals) ? (vals as number[])[0] : (vals as number);
    const val = availableYears[idx];
    if (val !== currentYear) {
      router.push(`/${encodeURIComponent(url)}/${val}`);
    }
  }

  let currentIndex = availableYears.indexOf(sliderValue);
  if (currentIndex === -1) {
    currentIndex = availableYears.findIndex((y: number) => y >= sliderValue);
    if (currentIndex === -1) currentIndex = availableYears.length - 1;
  }

  return (
    <div className="flex flex-col space-y-6 w-full py-4">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-4xl font-bold text-white text-glow">{sliderValue}</h3>
          <p className="text-sm font-medium text-indigo-300">Target Year</p>
        </div>
        
        {cdxData?.years?.length === 0 && (
           <p className="text-xs text-orange-400">Loading timeline...</p>
        )}
      </div>

      <Slider
        min={0}
        max={availableYears.length - 1}
        step={1}
        value={[currentIndex]}
        onValueChange={handleValueChange}
        onValueCommitted={handleCommit}
        className="w-full cursor-pointer py-4"
      />
      
      <div className="flex justify-between text-xs font-semibold text-neutral-500 uppercase tracking-widest">
        <span>{availableYears[0]}</span>
        <span className="text-neutral-400">Drag to time travel ({availableYears.length} snapshots)</span>
        <span>{availableYears[availableYears.length - 1]}</span>
      </div>
    </div>
  )
}

