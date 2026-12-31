'use client'

import { useRef, useState } from 'react'
import { fly, ruler, usePlaying, useSequence, wait, type Point } from '@/lib/motion'
import type { EventSystem } from '@/lib/site'

/** How long each event stays up: time to watch it travel, then read its story. */
const CYCLE = 10_000

/**
 * An event-driven system drawn around its Kafka bus. Picking a topic marks the
 * service that publishes it and the ones that listen. Wide screens put the
 * services side by side above the bus; phones turn the bus upright beside them.
 *
 * On screen, the event is replayed as packets along the wires, one topic after
 * another until a visitor picks one. Standing still, every service it touches is lit.
 */
export default function EventDiagram({ name, system }: { name: string; system: EventSystem }) {
  const [active, setActive] = useState(0)
  const [touring, setTouring] = useState(true)
  /** The boxes the event has reached so far, or null when nothing is moving. */
  const [reached, setReached] = useState<string[] | null>(null)
  const layer = useRef<HTMLDivElement>(null)
  const playing = usePlaying(layer)

  const event = system.events[active]
  const nameOf = (id: string) => system.services.find((service) => service.id === id)?.name ?? id

  async function replay(signal: AbortSignal) {
    const light = (id: string) => setReached((ids) => [...(ids ?? []), id])
    const find = (selector: string) => ruler(layer.current!)(layer.current!.querySelector(selector)!)

    setReached([])
    await wait(400, signal)

    if (event.request) {
      light('entry-0')
      await wait(350, signal)
      const bus = find('.bus')
      const upright = bus.height > bus.width
      const [app, gateway] = [find('[data-id="entry-0"]'), find('[data-id="entry-1"]')]
      const link: Point[] = upright
        ? [[app.left + 23, app.bottom], [app.left + 23, gateway.top]]
        : [[app.right, app.y], [gateway.left, gateway.y]]
      await fly(layer.current, link, signal, { speed: 0.2 })
      light('entry-1')
      await wait(450, signal)
      if (!upright) {
        // Down from the gateway to the rail, along it, and into the service.
        const plant = find('.plant')
        const service = find(`[data-id="${event.from}"]`)
        const rail = plant.top + 21
        await fly(layer.current, [[plant.x, plant.top], [plant.x, rail], [service.x, rail], [service.x, service.top]], signal)
      }
    }

    light(event.from)
    await wait(450, signal)

    await Promise.all(
      event.to.map(async (id) => {
        const bus = find('.bus')
        const from = find(`[data-id="${event.from}"] + .stub`)
        const to = find(`[data-id="${id}"] + .stub`)
        const path: Point[] =
          bus.height > bus.width
            ? [[from.right, from.y], [bus.x, from.y], [bus.x, to.y], [to.right, to.y]]
            : [[from.x, from.top], [from.x, bus.y], [to.x, bus.y], [to.x, to.top]]
        await fly(layer.current, path, signal)
        light(id)
      }),
    )
  }

  useSequence(
    playing,
    `${active} ${touring}`,
    async (signal) => {
      for (;;) {
        await Promise.all([replay(signal), wait(CYCLE, signal)])
        if (touring) return setActive((active + 1) % system.events.length)
      }
    },
    () => setReached(null),
  )

  return (
    <div className="diagram packets" ref={layer} style={{ '--cycle': `${CYCLE}ms` } as React.CSSProperties}>
      <div className="trace">
        <div className="topics" role="group" aria-label={`Trace an event through ${name}`}>
          {system.events.map(({ topic }, index) => (
            <button
              key={topic}
              type="button"
              aria-pressed={index === active}
              data-timed={(playing && touring && index === active) || undefined}
              onClick={() => {
                setActive(index)
                setTouring(false)
              }}
            >
              {topic}
            </button>
          ))}
        </div>
        {/* Announced when a visitor picks an event, not each time the tour moves on. */}
        <p aria-live={touring ? 'off' : 'polite'}>
          <span className="sr-only">
            {nameOf(event.from)} publishes {event.topic}. {event.to.map(nameOf).join(', ')} receive it.{' '}
          </span>
          {event.story}
        </p>
      </div>

      <ol className="entry" aria-label="Request path">
        {system.entry.map((box, index) => (
          <li
            key={box.name}
            className="box"
            data-id={`entry-${index}`}
            data-lit={reached?.includes(`entry-${index}`) || undefined}
          >
            <strong>{box.name}</strong>
            <span>{box.note}</span>
          </li>
        ))}
      </ol>

      <div className="plant">
        <ul className="services" aria-label="Services" style={{ '--n': system.services.length } as React.CSSProperties}>
          {system.services.map((service) => {
            const part = service.id === event.from ? 'from' : event.to.includes(service.id) ? 'to' : 'idle'
            const role = reached === null || reached.includes(service.id) ? part : 'idle'
            return (
              <li key={service.id} data-role={role}>
                <div className="box" data-id={service.id}>
                  <strong>{service.name}</strong>
                  <span>{service.note}</span>
                  {service.store && <span className="store">{service.store}</span>}
                </div>
                <div className="stub" aria-hidden="true">
                  {role !== 'idle' && <span>{role === 'from' ? 'publishes' : 'receives'}</span>}
                </div>
              </li>
            )
          })}
        </ul>
        <div className="bus" aria-hidden="true">
          <span>Kafka</span>
          <strong>{event.topic}</strong>
        </div>
      </div>
    </div>
  )
}
