'use client'

import { useRef, useState } from 'react'
import { fly, ruler, usePlaying, useSequence, wait, type Point } from '@/lib/motion'
import type { Flow } from '@/lib/site'

/**
 * A pipeline drawn left to right (top to bottom on phones), with an optional
 * return path. On screen, work moves through it one step at a time. Where there
 * is a return path, every other run takes it once before finishing.
 */
export default function FlowDiagram({ flow }: { flow: Flow }) {
  const { steps, loop } = flow
  const [lit, setLit] = useState<number | null>(null)
  const [returning, setReturning] = useState(false)
  const layer = useRef<HTMLDivElement>(null)
  const playing = usePlaying(layer)

  async function hop(from: number, signal: AbortSignal) {
    const measure = ruler(layer.current!)
    const boxes = layer.current!.querySelectorAll('.box')
    const [a, b] = [measure(boxes[from]), measure(boxes[from + 1])]
    const link: Point[] = b.top >= a.bottom ? [[a.left + 27, a.bottom], [a.left + 27, b.top]] : [[a.right, a.y], [b.left, b.y]]
    await fly(layer.current, link, signal, { speed: 0.12 })
  }

  async function goBack(signal: AbortSignal) {
    const wire = layer.current!.querySelector('.loop')!
    setReturning(true)
    // Phones describe the return path in words instead of drawing it.
    if (getComputedStyle(wire).borderBottomWidth === '0px') await wait(1600, signal)
    else {
      const { left, right, top, bottom } = ruler(layer.current!)(wire)
      const link: Point[] = [[right - 1, top], [right - 1, bottom - 1], [left + 1, bottom - 1], [left + 1, top]]
      await fly(layer.current, link, signal, { speed: 0.34, className: 'packet-note' })
    }
    setReturning(false)
  }

  useSequence(
    playing,
    null,
    async (signal) => {
      for (let round = 0; ; round++) {
        let detour = loop !== undefined && round % 2 === 0
        for (let step = 0; step < steps.length; ) {
          setLit(step)
          await wait(850, signal)
          if (loop && detour && step === loop.from) {
            detour = false
            await goBack(signal)
            step = loop.to
          } else {
            if (step < steps.length - 1) await hop(step, signal)
            step++
          }
        }
        await wait(1200, signal)
        setLit(null)
        await wait(900, signal)
      }
    },
    () => {
      setLit(null)
      setReturning(false)
    },
  )

  return (
    <div className="flow packets" ref={layer} style={{ '--n': steps.length } as React.CSSProperties}>
      <ol>
        {steps.map((step, index) => (
          <li key={step.name} className="box" data-lit={index === lit || undefined}>
            <strong>{step.name}</strong>
            <span>{step.note}</span>
          </li>
        ))}
      </ol>
      {loop && (
        <p
          className="loop"
          data-lit={returning || undefined}
          style={{ '--from': loop.to, '--span': loop.from - loop.to } as React.CSSProperties}
        >
          <span>
            <strong className="loop-path">After {steps[loop.from].name}: </strong>
            {loop.label}
          </span>
        </p>
      )}
    </div>
  )
}
