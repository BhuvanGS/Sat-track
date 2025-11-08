"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import createGlobe, { type Marker } from "cobe"

type Props = {
  markers?: Marker[]
  focus?: { lat: number; lng: number } // when provided, animate to center this lat/lng
} & React.CanvasHTMLAttributes<HTMLCanvasElement>

export default function AceternityGlobe({ markers = [], focus, ...rest }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [phi, setPhi] = useState(0)
  const [theta, setTheta] = useState(0)
  const animationRef = useRef<number | null>(null)
  const isDraggingRef = useRef(false)
  const lastPosRef = useRef<{ x: number; y: number } | null>(null)

  // Smoothly animate to target phi/theta when focus updates
  useEffect(() => {
    if (!focus) return
    const targetPhi = (-focus.lng * Math.PI) / 180
    const targetTheta = (focus.lat * Math.PI) / 180

    const duration = 750
    const start = performance.now()
    const startPhi = phi
    const startTheta = theta

    const animate = (tNow: number) => {
      const p = Math.min(1, (tNow - start) / duration)
      // simple ease-out
      const e = 1 - Math.pow(1 - p, 3)
      setPhi(startPhi + (targetPhi - startPhi) * e)
      setTheta(startTheta + (targetTheta - startTheta) * e)
      if (p < 1) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }

    if (animationRef.current) cancelAnimationFrame(animationRef.current)
    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [focus]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let width = canvas.offsetWidth
    let height = canvas.offsetHeight
    const dpr = Math.min(window.devicePixelRatio, 2)

    canvas.width = width * dpr
    canvas.height = height * dpr

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: width * dpr,
      height: height * dpr,
      phi,
      theta,
      dark: 1,
      diffuse: 1.2,
      scale: 1,
      mapSamples: 16000,
      mapBrightness: 6,
      baseColor: [0.2, 0.2, 0.2],
      glowColor: [0.2, 0.2, 0.2],
      markerColor: [1, 1, 1],
      markers,
      onRender: () => {}, // no-op
    })

    let raf = 0
    const onFrame = () => {
      const g = globe as any
      g.props = { ...(g.props || {}), phi, theta, markers }
      raf = requestAnimationFrame(onFrame)
    }
    onFrame()

    const onResize = () => {
      width = canvas.offsetWidth
      height = canvas.offsetHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      const g = globe as any
      g.props = { ...(g.props || {}), width: width * dpr, height: height * dpr }
    }
    window.addEventListener("resize", onResize)

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
    const sensitivity = 0.005 // radians per pixel

    const onPointerDown = (e: PointerEvent) => {
      // stop any ongoing focus animation so drag feels responsive
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
      isDraggingRef.current = true
      lastPosRef.current = { x: e.clientX, y: e.clientY }
      canvas.setPointerCapture?.(e.pointerId)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || !lastPosRef.current) return
      const dx = e.clientX - lastPosRef.current.x
      const dy = e.clientY - lastPosRef.current.y
      lastPosRef.current = { x: e.clientX, y: e.clientY }

      // horizontal drag rotates around vertical axis (phi)
      setPhi((p) => p + dx * sensitivity)
      // vertical drag tilts up/down (theta), clamp to avoid flipping poles
      setTheta((t) => clamp(t + dy * sensitivity, -Math.PI / 2 + 0.05, Math.PI / 2 - 0.05))
    }

    const endDrag = (e: PointerEvent) => {
      isDraggingRef.current = false
      lastPosRef.current = null
      try {
        canvas.releasePointerCapture?.(e.pointerId)
      } catch {}
    }

    canvas.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", endDrag)
    canvas.addEventListener("pointerleave", endDrag)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", onResize)
      globe.destroy()
      canvas.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", endDrag)
      canvas.removeEventListener("pointerleave", endDrag)
    }
  }, [phi, theta, markers])

  return (
    <div className="w-full h-full rounded-xl overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-grab active:cursor-grabbing"
        style={{ touchAction: "none" }}
        aria-label="Interactive globe"
        {...rest}
      />
    </div>
  )
}
