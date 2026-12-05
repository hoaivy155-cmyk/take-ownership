import { GRADE_LABEL, GRADE_COLOR } from '../utils'

export default function GradeBadge({ grade }: { grade: string }) {
  const bg = GRADE_COLOR[grade] ?? '#CDD8DB'
  const textColor = grade === 'A' ? '#073B4C' : grade === 'B' ? '#073B4C' : grade === 'C' ? '#073B4C' : '#fff'
  return (
    <span style={{
      background: bg,
      color: textColor,
      borderRadius: '4px',
      padding: '2px 8px',
      fontSize: '0.75rem',
      fontWeight: 700,
      fontFamily: 'var(--font-mono)',
      letterSpacing: '0.03em',
    }}>
      {grade} — {GRADE_LABEL[grade] ?? grade}
    </span>
  )
}
