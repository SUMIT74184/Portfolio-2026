'use client'

import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  baseVx: number
  baseVy: number
  radius: number
  baseRadius: number
  phase: number
  phaseSpeed: number
  color: string
  glowColor: string
}

interface DustMote {
  x: number
  y: number
  speed: number
  size: number
  alpha: number
  twinkle: number
  twinkleSpeed: number
}

interface Ripple {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
}

export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let animationId: number
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    // Smooth cursor interpolation
    const mouse = {
      x: -1000,
      y: -1000,
      targetX: -1000,
      targetY: -1000,
      active: false,
      radius: 200,
    }

    const ripples: Ripple[] = []

    const colorPalettes = [
      { core: 'rgba(13, 148, 136, ', glow: 'rgba(45, 212, 191, ' },  // Teal
      { core: 'rgba(15, 118, 110, ', glow: 'rgba(94, 234, 212, ' },  // Deep Teal
      { core: 'rgba(6, 182, 212, ',  glow: 'rgba(103, 232, 249, ' }, // Cyan
      { core: 'rgba(20, 184, 166, ', glow: 'rgba(52, 211, 153, ' },  // Emerald / Teal
      { core: 'rgba(45, 212, 191, ', glow: 'rgba(167, 243, 208, ' }, // Mint Teal
    ]

    // Initialize network particles (tuned density)
    const particleCount = Math.min(Math.floor((width * height) / 12000), 95)
    const particles: Particle[] = []

    for (let i = 0; i < particleCount; i++) {
      const vx = (Math.random() - 0.5) * 0.75
      const vy = (Math.random() - 0.5) * 0.75
      const baseRadius = Math.random() * 2 + 1.6
      const colorScheme = colorPalettes[Math.floor(Math.random() * colorPalettes.length)]
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx,
        vy,
        baseVx: vx,
        baseVy: vy,
        radius: baseRadius,
        baseRadius,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.03 + Math.random() * 0.04,
        color: colorScheme.core,
        glowColor: colorScheme.glow,
      })
    }

    // Initialize micro dust particles (upward floating motes)
    const dustCount = Math.min(Math.floor((width * height) / 16000), 65)
    const dustMotes: DustMote[] = []
    for (let i = 0; i < dustCount; i++) {
      dustMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 0.25 + Math.random() * 0.55,
        size: 0.8 + Math.random() * 1.4,
        alpha: 0.2 + Math.random() * 0.45,
        twinkle: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.04 + Math.random() * 0.06,
      })
    }

    const setCanvasSize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    setCanvasSize()

    const onMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX
      mouse.targetY = e.clientY
      mouse.active = true
    }

    const onClick = (e: MouseEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 5,
        maxRadius: 180,
        alpha: 0.6,
      })
    }

    const onMouseLeave = () => {
      mouse.active = false
      mouse.targetX = -1000
      mouse.targetY = -1000
    }

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.targetX = e.touches[0].clientX
        mouse.targetY = e.touches[0].clientY
        mouse.active = true
      }
    }

    const onTouchEnd = () => {
      mouse.active = false
      mouse.targetX = -1000
      mouse.targetY = -1000
    }

    window.addEventListener('resize', setCanvasSize)
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('click', onClick)
    window.addEventListener('mouseleave', onMouseLeave)
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('touchend', onTouchEnd)

    let time = 0

    const render = () => {
      time += 0.012

      // Smooth lerp mouse tracking
      mouse.x += (mouse.targetX - mouse.x) * 0.1
      mouse.y += (mouse.targetY - mouse.y) * 0.1

      ctx.clearRect(0, 0, width, height)

      // 1. Moving Aurora Gradient Mesh Orbs (Higher vibrancy & dynamic undulating waves)
      const orb1X = width * 0.25 + Math.sin(time * 0.7) * (width * 0.22)
      const orb1Y = height * 0.3 + Math.cos(time * 0.5) * (height * 0.18)
      const grad1Radius = Math.max(width, height) * (0.4 + Math.sin(time * 0.4) * 0.05)
      const grad1 = ctx.createRadialGradient(orb1X, orb1Y, 0, orb1X, orb1Y, grad1Radius)
      grad1.addColorStop(0, 'rgba(45, 212, 191, 0.24)')
      grad1.addColorStop(0.45, 'rgba(20, 184, 166, 0.12)')
      grad1.addColorStop(1, 'rgba(242, 247, 247, 0)')
      ctx.fillStyle = grad1
      ctx.fillRect(0, 0, width, height)

      const orb2X = width * 0.75 + Math.cos(time * 0.6) * (width * 0.2)
      const orb2Y = height * 0.6 + Math.sin(time * 0.45) * (height * 0.2)
      const grad2Radius = Math.max(width, height) * (0.45 + Math.cos(time * 0.35) * 0.05)
      const grad2 = ctx.createRadialGradient(orb2X, orb2Y, 0, orb2X, orb2Y, grad2Radius)
      grad2.addColorStop(0, 'rgba(6, 182, 212, 0.2)')
      grad2.addColorStop(0.5, 'rgba(13, 148, 136, 0.09)')
      grad2.addColorStop(1, 'rgba(242, 247, 247, 0)')
      ctx.fillStyle = grad2
      ctx.fillRect(0, 0, width, height)

      const orb3X = width * 0.5 + Math.sin(time * 0.4) * (width * 0.28)
      const orb3Y = height * 0.85 + Math.cos(time * 0.65) * (height * 0.15)
      const grad3 = ctx.createRadialGradient(orb3X, orb3Y, 0, orb3X, orb3Y, Math.max(width, height) * 0.38)
      grad3.addColorStop(0, 'rgba(94, 234, 212, 0.16)')
      grad3.addColorStop(0.6, 'rgba(15, 118, 110, 0.06)')
      grad3.addColorStop(1, 'rgba(242, 247, 247, 0)')
      ctx.fillStyle = grad3
      ctx.fillRect(0, 0, width, height)

      // Interactive Mouse Glow Halo with breathing aura
      if (mouse.x > -200 && mouse.y > -200) {
        const mouseGlowRadius = 280 + Math.sin(time * 3) * 20
        const mouseGlow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, mouseGlowRadius)
        mouseGlow.addColorStop(0, 'rgba(45, 212, 191, 0.28)')
        mouseGlow.addColorStop(0.4, 'rgba(20, 184, 166, 0.13)')
        mouseGlow.addColorStop(1, 'rgba(242, 247, 247, 0)')
        ctx.fillStyle = mouseGlow
        ctx.fillRect(0, 0, width, height)
      }

      // Draw active click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i]
        rip.radius += 3.5
        rip.alpha -= 0.015

        if (rip.alpha <= 0 || rip.radius >= rip.maxRadius) {
          ripples.splice(i, 1)
          continue
        }

        ctx.strokeStyle = `rgba(45, 212, 191, ${rip.alpha})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2)
        ctx.stroke()
      }

      // 2. Upward Floating Micro Dust Motes (Shimmering & Swaying)
      for (let i = 0; i < dustMotes.length; i++) {
        const dust = dustMotes[i]
        dust.y -= dust.speed
        dust.x += Math.sin(time * 2.5 + i * 1.5) * 0.4
        dust.twinkle += dust.twinkleSpeed

        if (dust.y < -10) {
          dust.y = height + 10
          dust.x = Math.random() * width
        }

        const alpha = Math.max(0.08, dust.alpha * (0.65 + 0.35 * Math.sin(dust.twinkle)))
        ctx.fillStyle = `rgba(13, 148, 136, ${alpha})`
        ctx.beginPath()
        ctx.arc(dust.x, dust.y, dust.size, 0, Math.PI * 2)
        ctx.fill()
      }

      // 3. Update & Draw Constellation Mesh & Kinetic Particle Physics
      const maxDistance = 145
      const mouseMaxDist = 200

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        // Organic pulsating radius and phase
        p.phase += p.phaseSpeed
        p.radius = p.baseRadius + Math.sin(p.phase) * 0.7

        // Subtle fluid flow vector (sinusoidal drift field)
        const flowVx = Math.cos(p.y * 0.003 + time * 0.8) * 0.15
        const flowVy = Math.sin(p.x * 0.003 + time * 0.8) * 0.15

        // Mouse gravity & vortex repulsion
        if (mouse.x > -200 && mouse.y > -200) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const dist = Math.hypot(dx, dy)

          if (dist < mouseMaxDist && dist > 0.1) {
            const force = (1 - dist / mouseMaxDist) * 1.4
            const angle = Math.atan2(dy, dx)
            p.vx += (Math.cos(angle) * force * 0.5 - Math.sin(angle) * force * 0.25)
            p.vy += (Math.sin(angle) * force * 0.5 + Math.cos(angle) * force * 0.25)
          }
        }

        // Apply friction and restore velocity toward natural drift
        p.vx += (p.baseVx + flowVx - p.vx) * 0.04
        p.vy += (p.baseVy + flowVy - p.vy) * 0.04
        p.x += p.vx
        p.y += p.vy

        // Wrap around boundaries
        if (p.x < -30) p.x = width + 30
        else if (p.x > width + 30) p.x = -30
        if (p.y < -30) p.y = height + 30
        else if (p.y > height + 30) p.y = -30

        // Draw connections between close nodes + triangular mesh fills
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]
          const dx = p.x - p2.x
          const dy = p.y - p2.y
          const dist = Math.hypot(dx, dy)

          if (dist < maxDistance) {
            const opacity = (1 - dist / maxDistance) * 0.45
            ctx.strokeStyle = `rgba(13, 148, 136, ${opacity})`
            ctx.lineWidth = 1.1
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(p2.x, p2.y)
            ctx.stroke()

            // Translucent mesh facets between 3 connected nodes
            for (let k = j + 1; k < particles.length; k++) {
              const p3 = particles[k]
              const d2 = Math.hypot(p2.x - p3.x, p2.y - p3.y)
              const d3 = Math.hypot(p.x - p3.x, p.y - p3.y)
              if (d2 < maxDistance * 0.75 && d3 < maxDistance * 0.75) {
                const triOpacity = (1 - (dist + d2 + d3) / (maxDistance * 2.5)) * 0.06
                ctx.fillStyle = `rgba(45, 212, 191, ${triOpacity})`
                ctx.beginPath()
                ctx.moveTo(p.x, p.y)
                ctx.lineTo(p2.x, p2.y)
                ctx.lineTo(p3.x, p3.y)
                ctx.closePath()
                ctx.fill()
              }
            }
          }
        }

        // Draw luminous energy beam connecting to mouse cursor
        if (mouse.x > -200 && mouse.y > -200) {
          const mouseDist = Math.hypot(p.x - mouse.x, p.y - mouse.y)
          if (mouseDist < mouseMaxDist) {
            const mouseLineOpacity = (1 - mouseDist / mouseMaxDist) * 0.55
            ctx.strokeStyle = `rgba(45, 212, 191, ${mouseLineOpacity})`
            ctx.lineWidth = 1.3
            ctx.beginPath()
            ctx.moveTo(p.x, p.y)
            ctx.lineTo(mouse.x, mouse.y)
            ctx.stroke()

            // Traveling photon dot along line to cursor
            const photonProgress = (time * 2 + i * 0.3) % 1
            const photonX = p.x + (mouse.x - p.x) * photonProgress
            const photonY = p.y + (mouse.y - p.y) * photonProgress
            ctx.fillStyle = `rgba(20, 184, 166, ${mouseLineOpacity * 0.8})`
            ctx.beginPath()
            ctx.arc(photonX, photonY, 1.8, 0, Math.PI * 2)
            ctx.fill()
          }
        }

        // 4. Draw glowing particle node with outer aura halo
        const currentAlpha = 0.65 + 0.35 * Math.sin(p.phase)
        
        // Outer halo
        const haloGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3.2)
        haloGrad.addColorStop(0, `${p.glowColor}${currentAlpha * 0.45})`)
        haloGrad.addColorStop(1, `${p.glowColor}0)`)
        ctx.fillStyle = haloGrad
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius * 3.2, 0, Math.PI * 2)
        ctx.fill()

        // Solid core
        ctx.fillStyle = `${p.color}${currentAlpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, Math.max(1, p.radius), 0, Math.PI * 2)
        ctx.fill()
      }

      animationId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', setCanvasSize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('click', onClick)
      window.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [])

  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />
}
