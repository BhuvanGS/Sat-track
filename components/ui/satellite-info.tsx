"use client"

export function SatelliteInfo({
  lat,
  lng,
  altitude,
  timestamp,
  error,
}: {
  lat?: number
  lng?: number
  altitude?: number
  timestamp?: number
  error?: string
}) {
  if (error) {
    return (
      <p className="text-xs opacity-80">
        {"Error: "}
        {error}
      </p>
    )
  }
  if (lat == null || lng == null) return null

  const time = timestamp ? new Date(timestamp * 1000).toLocaleTimeString() : undefined

  return (
    <div
      className="
        text-sm px-3 py-2 rounded-md border
        border-white text-white
        font-light"
      aria-live="polite"
    >
      <span className="mr-4">{`Lat: ${lat.toFixed(3)}`}</span>
      <span className="mr-4">{`Lon: ${lng.toFixed(3)}`}</span>
      {altitude != null && <span className="mr-4">{`Alt: ${altitude.toFixed(1)} km`}</span>}
      {time && <span className="opacity-80">{`Updated: ${time}`}</span>}
    </div>
  )
}
