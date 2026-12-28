'use client'

import { useState } from 'react'
import type { EventSystem } from '@/lib/site'

/**
 * An event-driven system drawn around its Kafka bus. Picking a topic marks the
 * service that publishes it and the ones that listen. Wide screens put the
 * services side by side above the bus; phones turn the bus upright beside them.
 */
export default function EventDiagram({ name, system }: { name: string; system: EventSystem }) {
  const [active, setActive] = useState(0)
  const event = system.events[active]
  const nameOf = (id: string) => system.services.find((service) => service.id === id)?.name ?? id

  return (
    <div className="diagram">
      <div className="trace">
        <div className="topics" role="group" aria-label={`Trace an event through ${name}`}>
          {system.events.map(({ topic }, index) => (
            <button key={topic} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>
              {topic}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          <span className="sr-only">
            {nameOf(event.from)} publishes {event.topic}. {event.to.map(nameOf).join(', ')} receive it.{' '}
          </span>
          {event.story}
        </p>
      </div>

      <ol className="entry" aria-label="Request path">
        {system.entry.map((box) => (
          <li key={box.name} className="box">
            <strong>{box.name}</strong>
            <span>{box.note}</span>
          </li>
        ))}
      </ol>

      <div className="plant">
        <ul className="services" aria-label="Services" style={{ '--n': system.services.length } as React.CSSProperties}>
          {system.services.map((service) => {
            const role = service.id === event.from ? 'from' : event.to.includes(service.id) ? 'to' : 'idle'
            return (
              <li key={service.id} data-role={role}>
                <div className="box">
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
