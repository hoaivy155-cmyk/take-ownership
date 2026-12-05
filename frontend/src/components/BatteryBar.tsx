export default function BatteryBar({ value }: { value: number }) {
  const color = value >= 80 ? '#06D6A0' : value >= 50 ? '#FFC145' : '#EF476F'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <div style={{ flex: 1, height: '6px', background: '#CDD8DB', borderRadius: '3px', overflow: 'hidden' }}>
        <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: '3px' }} />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', minWidth: '36px', color: '#073B4C' }}>
        {value}%
      </span>
    </div>
  )
}
