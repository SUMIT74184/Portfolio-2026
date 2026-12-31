import { wait } from './motion'

/**
 * Inventendo's StockCorrectnessTest, rebuilt for the browser: many requests, a
 * pool of workers and one stock row. Nothing here is scripted. Each request reads
 * the row, takes a moment, then writes back what it worked out, so without the
 * lock the requests really do overwrite each other.
 */
export type RaceStep =
  | { type: 'reading'; id: number }
  /** `unit` is the one this request believes it got. `reserved` is what it wrote to the row. */
  | { type: 'reserved'; id: number; unit: number; reserved: number }
  | { type: 'refused'; id: number }

type RaceOptions = {
  requests: number
  units: number
  workers: number
  lock: boolean
  /** Shortest and longest gap between reading the row and writing it, in ms. */
  gap: [number, number]
  signal: AbortSignal
  onStep: (step: RaceStep) => void
}

export async function race({ requests, units, workers, lock, gap, signal, onStep }: RaceOptions) {
  const row = { reserved: 0 }
  let queue: Promise<unknown> = Promise.resolve()

  // SELECT ... FOR UPDATE: wait for whoever holds the row, then hold it.
  const withLock = (job: () => Promise<void>) => {
    const turn = queue.then(job)
    queue = turn.catch(() => {})
    return turn
  }

  const reserve = async (id: number) => {
    // Requests queued for the lock still get their turn after a run is cancelled. Stop them here.
    signal.throwIfAborted()
    const seen = row.reserved
    onStep({ type: 'reading', id })
    await wait(gap[0] + Math.random() * (gap[1] - gap[0]), signal)
    if (seen >= units) return onStep({ type: 'refused', id })
    row.reserved = seen + 1
    onStep({ type: 'reserved', id, unit: seen, reserved: row.reserved })
  }

  let next = 0
  const worker = async () => {
    while (next < requests) {
      const id = next++
      await (lock ? withLock(() => reserve(id)) : reserve(id))
    }
  }
  await Promise.all(Array.from({ length: workers }, worker))
  return row.reserved
}
