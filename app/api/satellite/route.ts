export const dynamic = "force-dynamic"

const N2YO_BASE = "https://api.n2yo.com/rest/v1/satellite/positions"
const ISS_ID = 25544

export async function GET() {
  const apiKey = process.env.N2YO_API_KEY
  try {
    if (apiKey) {
      // N2YO needs observer lat/lng/alt and seconds; we use (0,0,0) and 1-second window
      const url = `${N2YO_BASE}/${ISS_ID}/0/0/0/1?apiKey=${apiKey}`
      const res = await fetch(url, { cache: "no-store" })
      if (!res.ok) throw new Error(`N2YO error ${res.status}`)
      const json = await res.json()
      const p = json.positions?.[0]
      if (p) {
        return Response.json({
          lat: p.satlatitude,
          lng: p.satlongitude,
          altitude: p.sataltitude,
          timestamp: p.timestamp ?? json.info?.time ?? Math.floor(Date.now() / 1000),
        })
      }
    }
  } catch (_) {
    // will try fallback below
  }

  // Fallback: public API without key
  try {
    const res = await fetch("https://api.wheretheiss.at/v1/satellites/25544", { cache: "no-store" })
    if (!res.ok) throw new Error(`Fallback error ${res.status}`)
    const j = await res.json()
    return Response.json({
      lat: j.latitude,
      lng: j.longitude,
      altitude: j.altitude,
      timestamp: Math.floor(Date.now() / 1000),
    })
  } catch (e) {
    return Response.json({ error: "Failed to fetch satellite position" }, { status: 500 })
  }
}


