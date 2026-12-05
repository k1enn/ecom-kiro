import type { Grade } from '../api'
import { GRADES } from '../labels'

export default function GradeBadge({ grade }: { grade: Grade }) {
  const { label, bg, fg } = GRADES[grade]
  return (
    <span className="badge" style={{ background: bg, color: fg }}>
      {grade} · {label}
    </span>
  )
}
