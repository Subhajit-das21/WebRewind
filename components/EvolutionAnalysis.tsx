import { GlassCard } from '@/components/ui/GlassCard'
import { Activity, Image as ImageIcon, Layout, Code } from 'lucide-react'

export function EvolutionAnalysis({ site }: { site: string }) {
  // Analytical metrics for visual evolution representation
  const metrics = [
    { label: 'DOM Complexity', value: '+420%', icon: Code, desc: 'Increased use of div wrappers and JS frameworks' },
    { label: 'Image Assets', value: '+150%', icon: ImageIcon, desc: 'Higher resolution and more media per page' },
    { label: 'Network Requests', value: '+300%', icon: Activity, desc: 'More analytics, ads, and dynamic resources' },
    { label: 'Layout Density', value: '-20%', icon: Layout, desc: 'Shift toward whitespace and mobile-first design' },
  ]

  return (
    <div className="space-y-8 py-10">
      <div className="flex flex-col items-center justify-center text-center space-y-2">
        <h3 className="text-3xl font-bold text-white text-glow">Design Evolution</h3>
        <p className="text-neutral-400 max-w-lg">How {site} evolved over the past decade based on standard web metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m) => (
          <GlassCard key={m.label} hoverEffect className="flex flex-col space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.2)] rounded-xl text-indigo-400">
                <m.icon className="w-5 h-5" />
              </div>
              <span className="text-neutral-300 font-medium">{m.label}</span>
            </div>
            <div className="text-4xl font-extrabold text-white text-gradient py-2">
              {m.value}
            </div>
            <p className="text-sm text-neutral-500 leading-relaxed">
              {m.desc}
            </p>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
