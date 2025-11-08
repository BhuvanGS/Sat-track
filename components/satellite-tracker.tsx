"use client"

import useSWR from "swr"
import { useCallback, useMemo } from "react"
import AceternityGlobe from "./ui/aceternity-globe"
import { TrackButton } from "./ui/track-button"
import { SatelliteInfo } from "./ui/satellite-info"

type SatPos = {
  lat: number
  lng: number
  altitude?: number
  timestamp?: number
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function SatelliteTracker({
  tracking,
  onTrack,
}: {
  tracking: boolean
  onTrack: () => void
}) {
  const { data, error } = useSWR<SatPos>("/api/satellite", fetcher, {
    refreshInterval: 5_000,
    revalidateOnFocus: false,
  })

  const pos = useMemo<SatPos | null>(() => {
    if (!data) return null
    return data
  }, [data])

  const marker = useMemo(() => {
    if (!pos) return []
    return [
      {
        location: [pos.lat, pos.lng] as [number, number],
        color: [1, 1, 1] as [number, number, number], 
        size: 0.05,
      },
    ]
  }, [pos])

  const focus = useMemo(() => {
    if (!tracking || !pos) return undefined
    return { lat: pos.lat, lng: pos.lng }
  }, [tracking, pos])

  const handleTrack = useCallback(() => {
    onTrack()
  }, [onTrack])

  return (
    <section className="flex flex-col items-center justify-center gap-6">
      <div className="size-[min(80vw,560px)]">
        <AceternityGlobe markers={marker} focus={focus} aria-label="3D globe showing satellite position" />
      </div>

      <TrackButton onClick={handleTrack} />

      <SatelliteInfo
        lat={pos?.lat}
        lng={pos?.lng}
        altitude={pos?.altitude}
        timestamp={pos?.timestamp}
        error={error ? "Failed to load data" : undefined}
      />
    </section>
  )
}
