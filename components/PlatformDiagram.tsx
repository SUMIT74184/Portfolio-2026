import type { Platform, Step } from '@/lib/site'

function Row({ label, boxes, className }: { label: string; boxes: Step[]; className?: string }) {
  return (
    <ul className={className} aria-label={label} style={{ '--n': boxes.length } as React.CSSProperties}>
      {boxes.map((box) => (
        <li key={box.name}>
          <div className="box">
            <strong>{box.name}</strong>
            <span>{box.note}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** A whole product drawn in layers: ways in, the API, its modules, and what they rest on. */
export default function PlatformDiagram({ platform }: { platform: Platform }) {
  const { entry, api, modules, base } = platform
  return (
    <div className="layers" style={{ '--m': modules.length } as React.CSSProperties}>
      <Row label="Ways in" boxes={entry} />
      <p className="api">
        <strong>{api.name}</strong> {api.note}
      </p>
      <Row label="Modules" boxes={modules} className="modules" />
      <Row label="Storage and models" boxes={base} className="base" />
    </div>
  )
}
