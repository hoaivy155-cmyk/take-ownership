import { formatVND } from '../utils'

export default function MoneyAmount({ amount, style }: { amount: number; style?: React.CSSProperties }) {
  return (
    <span style={{ fontFamily: 'var(--font-mono)', ...style }}>
      {formatVND(amount)}
    </span>
  )
}
