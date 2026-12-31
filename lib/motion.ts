'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'

/** A corner on a packet's path, in pixels from the top left of its layer. */
export type Point = [x: number, y: number]

/* One switch for every animation on the site. The choice is kept between visits. */

const KEY = 'motion-paused'
const listeners = new Set<() => void>()

function readPaused() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function setPaused(paused: boolean) {
  try {
    localStorage.setItem(KEY, paused ? '1' : '0')
  } catch {
    // Storage is blocked, so there is nowhere to keep the choice.
  }
  listeners.forEach((listener) => listener())
}

function subscribePaused(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const usePaused = () => useSyncExternalStore(subscribePaused, readPaused, () => false)

const REDUCED = '(prefers-reduced-motion: reduce)'

function subscribeReduced(listener: () => void) {
  const query = matchMedia(REDUCED)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

export const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduced, () => matchMedia(REDUCED).matches, () => true)

/** True while a drawing is on screen and allowed to move. */
export function usePlaying(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false)
  const paused = usePaused()
  const reduced = useReducedMotion()

  useEffect(() => {
    const element = ref.current
    if (!element) return
    // The middle of the screen, so a drawing starts once it is being looked at.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '-25% 0px -25% 0px',
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return visible && !paused && !reduced
}

/**
 * Runs an async animation while `playing`, and aborts it when that ends or `key`
 * changes. `reset` puts the drawing back to how it looks standing still.
 */
export function useSequence(
  playing: boolean,
  key: unknown,
  run: (signal: AbortSignal) => Promise<void>,
  reset: () => void,
) {
  const latest = useRef({ run, reset })
  useEffect(() => {
    latest.current = { run, reset }
  })

  useEffect(() => {
    if (!playing) return
    const controller = new AbortController()
    latest.current.run(controller.signal).catch((error) => {
      if (!controller.signal.aborted) console.error(error)
    })
    return () => {
      controller.abort()
      latest.current.reset()
    }
  }, [playing, key])
}

export function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason)
    const stop = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', stop)
      resolve()
    }, ms)
    signal.addEventListener('abort', stop, { once: true })
  })
}

/** Sends one packet along a path, at the same speed however long the path is. */
export async function fly(
  layer: HTMLElement | null,
  points: Point[],
  signal: AbortSignal,
  { speed = 0.5, className = '' }: { speed?: number; className?: string } = {},
) {
  signal.throwIfAborted()
  if (!layer) return

  const reached = [0]
  for (let i = 1; i < points.length; i++) {
    reached.push(reached[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  }
  const total = reached[reached.length - 1]
  if (!total) return

  const frames = points.map(([x, y], i) => ({ transform: `translate(${x}px, ${y}px)`, offset: reached[i] / total }))
  const duration = total / speed

  // A head with two echoes behind it, so the eye can follow the direction.
  const packets = [0, 1, 2].map((echo) => {
    const element = document.createElement('i')
    element.className = `packet ${className}`
    element.dataset.echo = String(echo)
    layer.append(element)
    return { element, animation: element.animate(frames, { duration, delay: echo * 45, fill: 'both' }) }
  })
  const clear = () => packets.forEach(({ element, animation }) => {
    animation.cancel()
    element.remove()
  })

  try {
    await wait(duration, signal)
  } finally {
    clear()
  }
}

/** Measures elements against the layer that packets are drawn on. */
export function ruler(layer: HTMLElement) {
  const origin = layer.getBoundingClientRect()
  return (element: Element) => {
    const box = element.getBoundingClientRect()
    const left = box.left - origin.left
    const top = box.top - origin.top
    return {
      left,
      top,
      right: left + box.width,
      bottom: top + box.height,
      x: left + box.width / 2,
      y: top + box.height / 2,
      width: box.width,
      height: box.height,
    }
  }
}
