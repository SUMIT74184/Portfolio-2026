'use client'

import { Pause, Play } from 'lucide-react'
import { setPaused, usePaused } from '@/lib/motion'

/** Stops or restarts every moving drawing on the page. Hidden by CSS for visitors who asked for less motion. */
export default function MotionToggle() {
  const paused = usePaused()
  const Icon = paused ? Play : Pause
  const label = paused ? 'Play animations' : 'Pause animations'
  return (
    <button type="button" className="motion-toggle" aria-label={label} title={label} onClick={() => setPaused(!paused)}>
      <Icon size={20} fill="currentColor" strokeWidth={0} aria-hidden="true" />
    </button>
  )
}
