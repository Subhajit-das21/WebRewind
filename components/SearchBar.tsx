'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function SearchBar() {
  const [url, setUrl] = useState('')
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!url) return

    let cleanUrl = url.trim().toLowerCase()
    cleanUrl = cleanUrl.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
    
    // Redirect to current year by default
    const currentYear = new Date().getFullYear();
    router.push(`/${encodeURIComponent(cleanUrl)}/${currentYear}`)
  }

  return (
    <form onSubmit={handleSearch} className="relative group max-w-2xl mx-auto w-full">
      <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 rounded-full blur-md opacity-40 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
      <div className="relative flex items-center bg-[#020205] backdrop-blur-2xl border border-white/10 rounded-full p-2 shadow-2xl">
        <div className="pl-4 pr-2 text-neutral-400">
          <Search className="w-5 h-5" />
        </div>
        <Input
          type="text"
          placeholder="Enter any website (example: google.com)"
          className="flex-1 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-lg placeholder:text-neutral-500 h-10 px-0"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button 
          type="submit" 
          className="rounded-full px-6 bg-white text-black hover:bg-neutral-200 transition-colors gap-2"
          disabled={!url}
        >
          Time Travel <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </form>
  )
}
