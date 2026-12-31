'use client'

import { useRef, useState } from 'react'
import { fly, ruler, usePlaying, useSequence, wait, type Point } from '@/lib/motion'
import type { Platform, Route, Step } from '@/lib/site'

function Row({ label, boxes, className, lit }: { label: string; boxes: Step[]; className: string; lit: string[] }) {
  return (
    <ul className={className} aria-label={label} style={{ '--n': boxes.length } as React.CSSProperties}>
      {boxes.map((box) => (
        <li key={box.name}>
          <div className="box" data-id={box.name} data-lit={lit.includes(box.name) || undefined}>
            <strong>{box.name}</strong>
            <span>{box.note}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

/**
 * A whole product drawn in layers: ways in, the API, its modules, and what they
 * rest on. On screen, requests the product really handles run down through them.
 */
export default function PlatformDiagram({ platform }: { platform: Platform }) {
  const { entry, api, modules, base, routes } = platform
  const [lit, setLit] = useState<string[]>([])
  const [request, setRequest] = useState<string | null>(null)
  const layer = useRef<HTMLDivElement>(null)
  const playing = usePlaying(layer)

  async function send({ via, label, module, stores }: Route, signal: AbortSignal) {
    const root = layer.current!
    const light = (id: string) => setLit((ids) => [...ids, id])
    const find = (selector: string) => ruler(root)(root.querySelector(selector)!)
    const box = (id: string) => find(`[data-id="${id}"]`)
    // Layers are stacked on phones, with a single line joining each pair.
    const stacked = getComputedStyle(root).getPropertyValue('--stacked').trim() === '1'
    const drop = (from: string, to: string): Point[] => {
      const [a, b] = [find(from), find(to)]
      return [[a.left + 25, a.bottom], [a.left + 25, b.top]]
    }

    setLit([via])
    await wait(700, signal)

    const [way, bar, part] = [box(via), find('.api'), box(module)]
    await fly(root, stacked ? drop('.ways', '.api') : [[way.x, way.bottom], [way.x, bar.y]], signal, { speed: 0.15 })
    setRequest(label)
    await wait(300, signal)
    if (stacked) await fly(root, drop('.api', '.modules'), signal, { speed: 0.15 })
    else await fly(root, [[way.x, bar.y], [part.x, bar.y], [part.x, part.top]], signal, { speed: 0.4 })
    light(module)
    await wait(700, signal)

    if (stacked) await fly(root, drop('.modules', '.base'), signal, { speed: 0.15 })
    await Promise.all(
      stores.map(async (id) => {
        if (!stacked) {
          const store = box(id)
          const rail = find('.base').top
          const foot = box(module)
          await fly(root, [[foot.x, foot.bottom], [foot.x, rail], [store.x, rail], [store.x, store.top]], signal, { speed: 0.4 })
        }
        light(id)
      }),
    )

    await wait(1900, signal)
    setLit([])
    setRequest(null)
    await wait(500, signal)
  }

  useSequence(
    playing,
    null,
    async (signal) => {
      for (let turn = 0; ; turn = (turn + 1) % routes.length) await send(routes[turn], signal)
    },
    () => {
      setLit([])
      setRequest(null)
    },
  )

  return (
    <div className="layers packets" ref={layer} style={{ '--m': modules.length } as React.CSSProperties}>
      <Row label="Ways in" boxes={entry} className="ways" lit={lit} />
      <p className="api">
        <span>
          <strong>{api.name}</strong> {api.note}
        </span>
        <span className="request" aria-hidden="true">{request}</span>
      </p>
      <Row label="Modules" boxes={modules} className="modules" lit={lit} />
      <Row label="Storage and models" boxes={base} className="base" lit={lit} />
    </div>
  )
}
