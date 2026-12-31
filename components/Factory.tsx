import './factory.css'

/*
 * The works around the vault door, drawn in SVG and moved by CSS alone.
 * `Factory` is the shop floor: an engine turns a gear train, which drives the
 * conveyor carrying Kafka events. `Crew` is everyone on the ground in front of it.
 * `Arch` is the stonework being built over the door.
 * Every figure stands with its feet at 0,0 and faces right.
 */

type Style = React.CSSProperties
type Job = 'hammer' | 'shovel' | 'write' | 'point' | 'valve' | 'weld' | 'carry' | 'push' | 'plan'

const round = (value: number) => Math.round(value * 100) / 100

const Tools: Record<Job, React.ReactNode> = {
  hammer: (
    <g className="arm hammer">
      <path className="limb" d="M0 -48H17" />
      <path className="tool" d="M17 -46V-70" />
      <path className="fill" d="M8 -78H26V-69H8Z" />
    </g>
  ),
  shovel: (
    <g className="arm shovel">
      <path className="limb" d="M0 -48 16 -34M0 -44 8 -28" />
      <path className="tool" d="M4 -30 36 -20" />
      <path className="fill" d="M34 -27 52 -20 48 -11 32 -14Z" />
    </g>
  ),
  write: (
    <>
      <path className="sheet-held" d="M13 -52 30 -56 33 -36 16 -32Z" />
      <path className="limb" d="M0 -46 12 -36 18 -37" />
      <g className="arm write"><path className="limb" d="M0 -48 14 -50 21 -46" /></g>
    </>
  ),
  point: <g className="arm point"><path className="limb" d="M0 -48 24 -62" /></g>,
  valve: (
    <>
      <path className="limb" d="M0 -48 20 -46" />
      <g transform="translate(26 -46)">
        <g className="spin valve"><circle className="wheel-rim" r="13" /><path className="tool" d="M-13 0H13M0 -13V13" /></g>
      </g>
    </>
  ),
  weld: (
    <>
      <path className="limb" d="M0 -46 18 -30" />
      <path className="tool" d="M16 -32 30 -20" />
      <g className="sparks"><path className="tool" d="M32 -18 44 -28M34 -16 50 -16M32 -13 42 -4M30 -22 32 -36" /></g>
    </>
  ),
  carry: (
    <>
      <path className="limb" d="M0 -46 14 -36 24 -36" />
      <path className="box-held" d="M10 -62H36V-38H10Z" />
    </>
  ),
  push: (
    <>
      <path className="limb" d="M0 -46 18 -30" />
      <path className="tool" d="M16 -30 34 -26 56 -8" />
      <path className="fill" d="M28 -34H66L56 -16H38Z" />
      <g transform="translate(58 -8)"><g className="spin barrow"><circle className="wheel-rim" r="8" /><path className="tool" d="M-8 0H8" /></g></g>
    </>
  ),
  plan: <path className="limb" d="M0 -48 16 -42" />,
}

/** Workers wear solid hats. Engineers wear long coats and outlined hats. */
function Person({ x = 0, y = 0, job, engineer, flip, walk, late = 0 }: {
  x?: number
  y?: number
  job: Job
  engineer?: boolean
  flip?: boolean
  walk?: boolean
  /** Seconds out of step with the others, so nobody moves in unison. */
  late?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} style={{ '--late': `${-late}s` } as Style}>
      {walk ? (
        <>
          <path className="limb leg" d="M0 -30V-3" />
          <path className="limb leg other" d="M0 -30V-3" />
        </>
      ) : (
        <path className="limb" d="M0 -30 -7 -3M0 -30 8 -3" />
      )}
      {engineer ? <path className="fill" d="M-7 -54H7L10 -20H-10Z" /> : <path className="torso" d="M0 -48V-32" />}
      <circle className="fill" cx="1" cy="-62" r="6.5" />
      <path className={engineer ? 'hat outlined' : 'hat'} d="M-9 -64A10 10 0 0 1 11 -64H16V-60.5H-9Z" />
      {Tools[job]}
    </g>
  )
}

/** Someone who walks from one place to another and back again. */
function Walker({ from, to, y, time, ...person }: { from: number; to: number; y: number; time: number; job: Job; late?: number }) {
  return (
    <g transform={`translate(0 ${y})`}>
      <g className="route" style={{ '--from': `${from}px`, '--to': `${to}px`, '--time': `${time}s` } as Style}>
        <Person walk {...person} />
      </g>
    </g>
  )
}

const TOOTH = 6

/** `at` turns the gear so that its teeth fall into the gaps of the one it drives. */
function Gear({ x, y, teeth, at = 0, time, back }: { x: number; y: number; teeth: number; at?: number; time: number; back?: boolean }) {
  const pitch = (teeth * TOOTH) / 2
  const point = (radius: number, turn: number) => {
    const angle = ((turn / teeth) * 360 + at) * (Math.PI / 180)
    return `${round(radius * Math.cos(angle))} ${round(radius * Math.sin(angle))}`
  }
  const outline = Array.from({ length: teeth }, (_, i) =>
    [point(pitch - 6, i - 0.3), point(pitch + 5, i - 0.14), point(pitch + 5, i + 0.14), point(pitch - 6, i + 0.3)].join('L'),
  ).join('L')
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={back ? 'spin back' : 'spin'} style={{ '--time': `${time}s` } as Style}>
        <path className="metal" d={`M${outline}Z`} />
        <circle className="thin" r={pitch * 0.68} />
        {[0, 60, 120].map((angle) => (
          <path key={angle} className="thin" d={`M${-pitch * 0.68} 0H${pitch * 0.68}`} transform={`rotate(${angle})`} />
        ))}
        <circle className="fill" r="7" />
      </g>
    </g>
  )
}

/** Where gear B's first tooth must sit to mesh with gear A, `angle` degrees round from A. */
const mesh = (angle: number, teethA: number, atA: number, teethB: number) =>
  angle + 180 - ((0.5 - ((angle - atA) * teethA) / 360) * 360) / teethB

const SMALL = { x: 282, y: 245, teeth: 10 }
const LARGE = { x: 378, y: 245, teeth: 22, at: mesh(0, 10, 0, 22) }
const UPPER = {
  x: round(LARGE.x + 108 * Math.cos(-Math.PI / 3)),
  y: round(LARGE.y + 108 * Math.sin(-Math.PI / 3)),
  teeth: 14,
  at: mesh(-60, 22, LARGE.at, 14),
}
/** Seconds one tooth takes to pass, shared by the whole gear train. */
const BEAT = 0.42

const TOPICS = ['order-created', 'stock-moved', 'post.created']

export function Factory() {
  return (
    <svg className="factory" viewBox="0 0 1600 360" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
      <defs>
        <clipPath id="belt"><path d="M560 150H1030V262H560Z" /></clipPath>
      </defs>

      {/* Chimney and engine */}
      {[0, 1, 2].map((puff) => (
        <circle key={puff} className="smoke" cx="97" cy="118" r="11" style={{ '--late': `${-puff * 1.4}s` } as Style} />
      ))}
      <path className="metal" d="M86 190V128H108V190ZM81 128H113V120H81Z" />
      <path className="metal" d="M70 190H250V320H70Z" />
      {[0, 1, 2, 3].map((cylinder) => (
        <g key={cylinder} transform={`translate(${82 + cylinder * 41} 200)`}>
          <path className="hollow" d="M0 0H33V62H0Z" />
          <g className="piston" style={{ '--late': `${-cylinder * 0.3}s` } as Style}>
            <path className="fill" d="M3 4H30V20H3Z" />
            <path className="tool" d="M16.5 20V62" />
          </g>
        </g>
      ))}
      <path className="metal" d="M70 260H250V320H70Z" />
      <text x="160" y="284" textAnchor="middle">Spring Boot</text>
      <path className="tool" d="M250 245H282" />

      {/* Gear train, engine to conveyor */}
      <path className="thin" d={`M${UPPER.x} ${UPPER.y + 14} 585 274M${UPPER.x + 8} ${UPPER.y - 12} 590 250`} />
      <path className="tool" d={`M282 245V320M378 245V320M${UPPER.x} ${UPPER.y}V320`} />
      <Gear {...SMALL} time={BEAT * SMALL.teeth} />
      <Gear {...LARGE} time={BEAT * LARGE.teeth} back />
      <Gear {...UPPER} time={BEAT * UPPER.teeth} />

      {/* Conveyor */}
      <path className="tool" d="M600 274V320M740 274V320M880 274V320M1010 274V320" />
      <path className="metal" d="M585 250H1030A12 12 0 0 1 1030 274H585A12 12 0 0 1 585 250Z" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={`translate(${590 + i * 48} 262)`}>
          <g className="spin roller"><circle className="thin" r="8" /><path className="thin" d="M-8 0H8" /></g>
        </g>
      ))}
      <g clipPath="url(#belt)">
        <g className="crates">
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${90 + i * 160} 206)`}>
              <path className="fill" d="M0 0H112V43H0Z" />
              <text className="on-crate" x="56" y="28" textAnchor="middle">{TOPICS[i % 3]}</text>
            </g>
          ))}
        </g>
      </g>
      <path className="metal" d="M500 176H580V320H500Z" />
      <text x="540" y="212" textAnchor="middle">API</text>
      <text x="540" y="232" textAnchor="middle">gateway</text>
      <path className="metal" d="M642 282H718V310H642Z" />
      <text x="680" y="302" textAnchor="middle">Kafka</text>

      {/* Storage */}
      <path className="metal" d="M1030 160V308A60 14 0 0 0 1150 308V160" />
      <ellipse className="metal" cx="1090" cy="160" rx="60" ry="14" />
      <path className="thin" d="M1030 210A60 14 0 0 0 1150 210M1030 260A60 14 0 0 0 1150 260" />
      <text x="1090" y="246" textAnchor="middle">PostgreSQL</text>

      {/* Catwalk */}
      <path className="metal" d="M590 140H1030V148H590Z" />
      <path className="thin" d="M590 104H1030M590 104V140M700 104V140M810 104V140M920 104V140M1030 104V140" />
      <path className="tool" d="M604 148V176M1016 148V160" />

      {/* Drawing office and stores, seen on wide screens */}
      <path className="metal" d="M1230 210H1350V290H1230ZM1240 290 1226 320M1340 290 1354 320" />
      <path className="thin" d="M1252 278V250A38 38 0 0 1 1328 250V278M1252 262H1328M1290 212V262" />
      <path className="metal" d="M1480 270H1530V320H1480ZM1532 270H1582V320H1532ZM1506 220H1556V270H1506Z" />

      <path className="ground" d="M0 320H1600" />

      {/* Those up on the machines */}
      <Person x={176} y={190} job="valve" late={0.5} />
      <Person x={226} y={190} job="hammer" flip late={0.3} />
      <Person x={660} y={140} job="write" engineer late={0.2} />
      <Walker from={700} to={980} y={140} time={15} job="carry" />
      <Person x={1566} y={270} job="carry" flip />
    </svg>
  )
}

/** Everyone on the ground. A layer of their own, so they stand in front of the door. */
export function Crew() {
  return (
    <svg className="factory crew" viewBox="0 0 1600 360" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
      <path className="fill" d="M0 320 14 298 30 306 44 320Z" />
      <Person x={34} y={346} job="shovel" flip late={0.2} />
      <Person x={282} y={350} job="write" engineer late={0.7} />

      {/* Two engineers over the drawing of the arch */}
      <Person x={396} y={350} job="plan" engineer />
      <Person x={470} y={350} job="plan" engineer flip />
      <path className="sheet-held" d="M408 294H458V324H408Z" />
      <path className="plan-ink" d="M416 318V312A17 12 0 0 1 450 312V318M416 318H450" />

      <Person x={608} y={350} job="hammer" late={0.1} />
      <path className="box-held" d="M630 326H656V350H630Z" />
      <Person x={744} y={350} job="weld" late={0.4} />
      <Person x={860} y={350} job="point" engineer flip />
      <Person x={950} y={350} job="hammer" flip late={0.5} />
      <path className="box-held" d="M902 326H928V350H902Z" />
      <Person x={1060} y={350} job="write" engineer late={0.3} />
      <Person x={1180} y={350} job="shovel" late={0.6} />
      <path className="fill" d="M1222 350 1238 330 1254 337 1268 350Z" />
      <Person x={1376} y={350} job="write" engineer flip />
      <Person x={1452} y={350} job="hammer" late={0.2} />
      <Walker from={60} to={1420} y={356} time={46} job="push" late={0.3} />
    </svg>
  )
}

const STONES = 13

/** One stone of the arch, by its place from left to right. */
function stone(index: number) {
  const corner = (radius: number, step: number) => {
    const angle = Math.PI + (step / STONES) * Math.PI
    return `${round(radius * Math.cos(angle))} ${round(radius * Math.sin(angle))}`
  }
  return `M${corner(302, index)}A302 302 0 0 1 ${corner(302, index + 1)}L${corner(352, index + 1)}A352 352 0 0 0 ${corner(352, index)}Z`
}

/** Drawn in the door's own coordinates, 600 units across with the centre at 0,0. */
export function Arch() {
  const top = (STONES - 1) / 2
  return (
    <svg className="arch" viewBox="-300 -300 600 600" aria-hidden="true">
      <defs>
        <clipPath id="under-beam"><path d="M-400 -424H400V300H-400Z" /></clipPath>
      </defs>
      {/* The wall inside the arch, which hides the machines behind it. The doorway is a hole through it. */}
      <path
        className="hollow"
        stroke="none"
        fillRule="evenodd"
        d="M-302 300V0A302 302 0 0 1 302 0V300ZM257 0A257 257 0 1 0 -257 0A257 257 0 1 0 257 0Z"
      />
      {[0, 1, 2, 3, 4, 5].map((course) => (
        <g key={course}>
          <path className="metal" d={`M-352 ${course * 50}H-302V${course * 50 + 50}H-352Z`} />
          <path className="metal" d={`M302 ${course * 50}H352V${course * 50 + 50}H302Z`} />
        </g>
      ))}
      {Array.from({ length: STONES }, (_, index) => index !== top && <path key={index} className="metal" d={stone(index)} />)}
      <path className="metal keystone-set" d={stone(top)} />

      {/* Scaffold and overhead crane */}
      <path className="tool" d="M-374 -300V300M374 -300V300M-374 -206H-286M374 -206H286M-400 300H400" />
      <path className="tool crane" d="M-374 -440V-300M374 -440V-300" />
      <path className="thin" d="M-374 -100 -352 -60M374 -100 352 -60M-374 -240H-300M374 -240H300" />
      <path className="metal crane" d="M-384 -440H384V-424H-384Z" />
      <g className="crane" clipPath="url(#under-beam)">
        <g className="trolley">
          <g className="hook">
            <path className="tool" d="M0 -560V-366M-30 -352 0 -372 30 -352" />
            <path className="metal keystone-held" d={stone(top)} />
          </g>
        </g>
      </g>
      <g className="crane trolley"><path className="fill" d="M-24 -450H24V-434H-24Z" /></g>

      <Person x={-338} y={-208} job="hammer" late={0.2} />
      <Person x={334} y={-208} job="point" engineer flip late={0.6} />
    </svg>
  )
}
