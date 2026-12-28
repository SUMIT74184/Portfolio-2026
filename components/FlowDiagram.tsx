import type { Flow } from '@/lib/site'

/** A pipeline drawn left to right (top to bottom on phones), with an optional return path. */
export default function FlowDiagram({ flow }: { flow: Flow }) {
  const { steps, loop } = flow
  return (
    <div className="flow" style={{ '--n': steps.length } as React.CSSProperties}>
      <ol>
        {steps.map((step) => (
          <li key={step.name} className="box">
            <strong>{step.name}</strong>
            <span>{step.note}</span>
          </li>
        ))}
      </ol>
      {loop && (
        <p className="loop" style={{ '--from': loop.to, '--span': loop.from - loop.to } as React.CSSProperties}>
          <span>
            <strong className="loop-path">After {steps[loop.from].name}: </strong>
            {loop.label}
          </span>
        </p>
      )}
    </div>
  )
}
