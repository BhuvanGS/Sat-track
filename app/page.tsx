"use client"

import { useState } from "react"
import SatelliteTracker from "@/components/satellite-tracker"

export default function Page() {
  const [tracking, setTracking] = useState(false)

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center gap-8" aria-label="Satellite tracker app">
      <SatelliteTracker tracking={tracking} onTrack={() => setTracking(true)} />
      <p className="text-white opacity-80 font-sans">{"Data updates every 10 seconds."}</p>
    </main>
  )
}
