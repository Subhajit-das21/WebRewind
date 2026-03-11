'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Slider } from '@/components/ui/slider'
import { useQueryClient } from '@tanstack/react-query'

interface TimelineSliderProps {
  url: string;
  currentYear: number;
}

export function TimelineSlider({ url, currentYear }: TimelineSliderProps) {
  const [sliderValue, setSliderValue] = useState(currentYear)
  const router = useRouter()
  const queryClient = useQueryClient()

  useEffect(() => {
    setSliderValue(currentYear)
  }, [currentYear])

  const minYear = 1996;
  const maxYear = new Date().getFullYear();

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
    const val = Array.isArray(vals) ? (vals as number[])[0] : (vals as number);
    setSliderValue(val)
    preloadSnapshot(val); // Prefetch the data so transition is instant
  }

  const handleCommit = (vals: number[] | readonly number[] | unknown) => {
    const val = Array.isArray(vals) ? (vals as number[])[0] : (vals as number);
    if (val !== currentYear) {
      router.push(`/${encodeURIComponent(url)}/${val}`);
    }
  }

  return (
    <div className="flex flex-col space-y-6 w-full py-4">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-4xl font-bold text-white text-glow">{sliderValue}</h3>
          <p className="text-sm font-medium text-indigo-300">Target Year</p>
        </div>
      </div>

      <Slider
        min={minYear}
        max={maxYear}
        step={1}
        value={[sliderValue]}
        onValueChange={handleValueChange}
        onValueCommitted={handleCommit}
        className="w-full cursor-pointer py-4"
      />
      
      <div className="flex justify-between text-xs font-semibold text-neutral-500 uppercase tracking-widest">
        <span>{minYear}</span>
        <span className="text-neutral-400">Drag to time travel</span>
        <span>{maxYear}</span>
      </div>
    </div>
  )
}
