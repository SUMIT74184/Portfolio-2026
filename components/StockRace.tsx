'use client'

import { useEffect, useRef, useState } from 'react'
import { fly, ruler, usePlaying, useReducedMotion } from '@/lib/motion'
import { race } from '@/lib/race'
import type { Trial } from '@/lib/site'

type Status = 'waiting' | 'reading' | 'reserved' | 'refused'

const range = (length: number) => Array.from({ length }, (_, index) => index)

/** The concurrency test, run for real in the visitor's browser, with the row lock or without it. */
export default function StockRace({ trial }: { trial: Trial }) {
  const { requests, units, workers } = trial
  const [status, setStatus] = useState<Status[]>(() => Array(requests).fill('waiting'))
  /** How many requests were promised each unit. More than one is an oversell. */
  const [claims, setClaims] = useState<number[]>(() => Array(units).fill(0))
  const [reserved, setReserved] = useState(0)
  const [holder, setHolder] = useState<number | null>(null)
  const [mode, setMode] = useState<'lock' | 'open' | null>(null)
  const [done, setDone] = useState(false)

  const layer = useRef<HTMLDivElement>(null)
  const running = useRef<AbortController | null>(null)
  const playing = usePlaying(layer)
  const reduced = useReducedMotion()

  async function run(lock: boolean) {
    running.current?.abort()
    const controller = new AbortController()
    running.current = controller
    const { signal } = controller

    setStatus(Array(requests).fill('waiting'))
    setClaims(Array(units).fill(0))
    setReserved(0)
    setHolder(null)
    setMode(lock ? 'lock' : 'open')
    setDone(false)

    const mark = (id: number, next: Status) => setStatus((all) => all.map((was, index) => (index === id ? next : was)))
    const flights: Promise<void>[] = []

    const deliver = async (id: number, unit: number) => {
      if (!reduced && layer.current) {
        const measure = ruler(layer.current)
        const at = (selector: string) => measure(layer.current!.querySelector(selector)!)
        const [from, row, to] = [at(`[data-request="${id}"]`), at('.row'), at(`[data-unit="${unit}"]`)]
        await fly(layer.current, [[from.x, from.y], [row.x, row.y], [to.x, to.y]], signal, { speed: 1.1 })
      }
      setClaims((all) => all.map((count, index) => (index === unit ? count + 1 : count)))
    }

    try {
      await race({
        requests,
        units,
        workers,
        lock,
        // Slowed down to watch. One at a time needs shorter turns than sixteen at once.
        gap: lock ? [50, 110] : [350, 1100],
        signal,
        onStep: (step) => {
          mark(step.id, step.type)
          if (step.type === 'reading') return lock && setHolder(step.id)
          if (step.type === 'refused') return
          setReserved(step.reserved)
          const flight = deliver(step.id, step.unit)
          // Starting another run cancels the packets still in the air, which is not an error.
          flight.catch(() => {})
          flights.push(flight)
        },
      })
      setHolder(null)
      await Promise.all(flights)
      setDone(true)
    } catch (error) {
      if (!signal.aborted) throw error
    }
  }

  // Runs once by itself when it first comes into view.
  const latest = useRef(run)
  useEffect(() => {
    latest.current = run
  })
  useEffect(() => {
    if (playing && !running.current) void latest.current(true)
  }, [playing])
  useEffect(
    () => () => {
      running.current?.abort()
      running.current = null
    },
    [],
  )

  const confirmed = status.filter((one) => one === 'reserved').length
  const refused = status.filter((one) => one === 'refused').length
  const oversold = done && confirmed > units

  let result = `${requests} requests are waiting for ${units} units.`
  if (mode && !done) result = mode === 'lock' ? 'One at a time: lock the row, check, reserve.' : 'Everyone reads the row at once.'
  if (done && !oversold) result = `${confirmed} reserved, ${refused} refused. Nobody was promised stock that isn’t there.`
  if (oversold) {
    result = `${confirmed} orders confirmed for ${units} units. The row says only ${reserved} are reserved, because requests overwrote each other.`
  }

  return (
    <div className="race sheet paper" id="stock-test">
      <div className="race-head">
        <div>
          <h3>{trial.title}</h3>
          <p>{trial.text}</p>
        </div>
        <div className="actions">
          <button type="button" className="button" aria-pressed={mode === 'lock'} onClick={() => run(true)}>
            Run with the lock
          </button>
          <button type="button" className="button" aria-pressed={mode === 'open'} onClick={() => run(false)}>
            Run without it
          </button>
        </div>
      </div>

      <div className="race-floor packets" ref={layer}>
        <div className="race-side">
          <p><strong>{requests} requests</strong></p>
          <ol className="requests" aria-hidden="true">
            {status.map((one, id) => (
              <li key={id} data-request={id} data-status={one}>{id + 1}</li>
            ))}
          </ol>
        </div>

        <div className="row box" data-locked={holder !== null || undefined} aria-hidden="true">
          <strong>Stock row</strong>
          <span className="count">{reserved}</span>
          <span>of {units} reserved</span>
          <span className="lock">
            {mode === 'open' ? 'no lock' : holder === null ? 'unlocked' : `locked by ${holder + 1}`}
          </span>
        </div>

        <div className="race-side">
          <p><strong>{units} units</strong></p>
          <ol className="units" aria-hidden="true">
            {range(units).map((unit) => (
              <li key={unit} data-unit={unit} data-claims={Math.min(claims[unit], 2)}>
                {claims[unit] > 1 && `×${claims[unit]}`}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="race-foot">
        <p className="result" data-oversold={oversold || undefined} role="status">{result}</p>
        <p>{trial.note}</p>
      </div>
    </div>
  )
}
