'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Arch, Crew, Factory } from '@/components/Factory'
import MotionToggle from '@/components/MotionToggle'
import { rememberOpen, removeVault, shutVault } from '@/lib/gate'
import { usePaused, useReducedMotion } from '@/lib/motion'
import { vault } from '@/lib/site'

/*
 * The front door. `data-vault` on <html> decides what shows: "shut" hides the site
 * behind the door, "opening" shows both, and no attribute means the site alone.
 * It is only ever set by script, so without JavaScript the site is simply there.
 *
 * This is an entrance, not a lock: the code and the site are both in the page source.
 */

type Phase = 'shut' | 'wrong' | 'unlocking' | 'open'

const turn = (count: number) => Array.from({ length: count }, (_, index) => (index * 360) / count)

export default function Vault() {
  const [phase, setPhase] = useState<Phase>('shut')
  const [entered, setEntered] = useState('')
  const [angle, setAngle] = useState(0)
  const root = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  // Kept outside state so that fast typing never reads a digit behind.
  const typed = useRef('')
  const opening = useRef(false)
  const paused = usePaused()
  const still = useReducedMotion() || paused

  const later = (ms: number, job: () => void) => timers.current.push(setTimeout(job, ms))

  // The script in the layout only runs on a full page load. This covers arriving from another page.
  useLayoutEffect(() => {
    shutVault()
    return () => {
      timers.current.forEach(clearTimeout)
      removeVault()
    }
  }, [])

  function swing() {
    document.documentElement.dataset.vault = 'opening'
    if (still) return removeVault()

    // Cut a hole in the wall and the machines exactly behind the door, ready to grow past the corners.
    const door = scene.current!.getBoundingClientRect()
    const [x, y] = [door.left + door.width / 2, door.top + door.height / 2]
    const radius = (door.width * 256) / 600
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20
    const style = root.current!.style
    style.setProperty('--x', `${x}px`)
    style.setProperty('--y', `${y}px`)
    style.setProperty('--shop', `${root.current!.querySelector('.factory')!.getBoundingClientRect().top}px`)
    style.setProperty('--from', `${radius}px`)
    style.setProperty('--to', `${far}px`)
    style.setProperty('--grow', String(far / radius))
    setPhase('open')
    later(1900, removeVault)
  }

  function unlock() {
    rememberOpen()
    setPhase('unlocking')
    setAngle((from) => from + 540)
    later(still ? 0 : 1050, swing)
  }

  function press(digit: string) {
    if (opening.current) return
    // A full row that didn't open the door is a wrong code, so this digit starts a new one.
    const code = (typed.current.length < vault.code.length ? typed.current : '') + digit
    typed.current = code
    setEntered(code)
    setPhase('shut')

    // Like a real combination lock, the dial changes direction for each number.
    setAngle((from) => {
      const ahead = (((Number(digit) * 36 - from) % 360) + 360) % 360 || 360
      return from + (code.length % 2 ? ahead : ahead - 360 || -360)
    })

    if (code.length === vault.code.length) {
      if (code === vault.code) {
        opening.current = true
        later(still ? 0 : 500, unlock)
      } else setPhase('wrong')
    }
  }

  function erase() {
    if (opening.current) return
    typed.current = typed.current.length < vault.code.length ? typed.current.slice(0, -1) : ''
    setEntered(typed.current)
    setPhase('shut')
  }

  function skip() {
    if (opening.current) return
    opening.current = true
    unlock()
  }

  const keys = useRef({ press, erase })
  useEffect(() => {
    keys.current = { press, erase }
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (document.documentElement.dataset.vault !== 'shut' || event.ctrlKey || event.metaKey || event.altKey) return
      if (/^\d$/.test(event.key)) keys.current.press(event.key)
      if (event.key === 'Backspace') keys.current.erase()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const busy = phase === 'unlocking' || phase === 'open'
  let message = vault.hint
  if (phase === 'wrong') message = `That’s not it. ${vault.hint}`
  if (busy) message = 'Unlocked. Come on in.'

  return (
    <section className="vault" data-phase={phase} data-still={paused || undefined} aria-labelledby="vault-title" ref={root}>
      <div className="vault-wall" />
      <MotionToggle />
      <Factory />

      <div className="vault-text">
        <h1 id="vault-title">Sumit Rai</h1>
        <p className="vault-lead">{vault.text}</p>
        <ol className="slots" aria-hidden="true">
          {Array.from(vault.code, (_, index) => (
            <li key={index} data-filled={index < entered.length || undefined}>{entered[index]}</li>
          ))}
        </ol>
        <p className="vault-hint" role="status">{message}</p>
        <button type="button" className="vault-skip" disabled={busy} onClick={skip}>
          Open without the code
        </button>
      </div>

      <div className="door-scene" ref={scene}>
        <Arch />
        <svg className="door-frame" viewBox="-300 -300 600 600" aria-hidden="true">
          <circle r="296" />
          <circle r="260" />
          {turn(24).map((at) => (
            <circle key={at} className="solid" r="4" cy="-287" transform={`rotate(${at + 7.5})`} />
          ))}
          <rect className="solid" x="-299" y="-128" width="42" height="58" />
          <rect className="solid" x="-299" y="70" width="42" height="58" />
        </svg>

        <div className="door">
          {[1, 2, 3, 4, 5].map((layer) => (
            <i key={layer} className="door-edge" style={{ '--layer': layer } as React.CSSProperties} />
          ))}
          <svg viewBox="-300 -300 600 600" aria-hidden="true">
            {turn(12).map((at) => (
              <g key={at} transform={`rotate(${at + 15})`}>
                <rect className="solid bolt" x="-11" y="-279" width="22" height="50" />
              </g>
            ))}
            <circle className="face" r="256" />
            <circle className="face-line" r="240" />
            <circle className="face-line" r="148" />
            {turn(100).map((at, index) => (
              <line key={at} className="face-line" y1="-148" y2={index % 10 ? -141 : -132} transform={`rotate(${at})`} />
            ))}
            <g className="wheel" style={{ transform: `rotate(${angle}deg)` }}>
              <path className="solid" d="M0 -146 12 -122H-12Z" />
              <circle r="114" />
              <circle r="98" />
              {turn(5).map((at) => (
                <path key={at} d="M-7 -29V-98M7 -29V-98" transform={`rotate(${at})`} />
              ))}
              <circle r="30" />
              <circle className="solid" r="11" />
            </g>
          </svg>
          <div className="digits" role="group" aria-label="Dial">
            {turn(10).map((at, digit) => (
              <button
                key={digit}
                type="button"
                disabled={busy}
                data-last={entered.endsWith(String(digit)) || undefined}
                style={{ '--at': `${at}deg` } as React.CSSProperties}
                onClick={() => press(String(digit))}
              >
                {digit}
              </button>
            ))}
          </div>
        </div>
      </div>
      <Crew />
    </section>
  )
}
