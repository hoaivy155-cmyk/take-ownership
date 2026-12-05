import { useState } from 'react'
import { getOrders, Order } from '../api'
import MoneyAmount from '../components/MoneyAmount'

const STATUS_COLOR: Record<string, string> = {
  New: '#118AB2', Shipping: '#FFC145', Completed: '#06D6A0', Cancelled: '#EF476F',
}

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = phone.trim()
    if (!trimmed) { setError('Please enter a phone number'); return }
    setError('')
    setLoading(true)
    try {
      const result = await getOrders(trimmed)
      setOrders(result)
    } catch {
      setError('Could not fetch orders. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.5rem', color: '#073B4C' }}>
        Order Lookup
      </h1>
      <p style={{ color: '#555', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Enter your phone number to view your orders.
      </p>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <input
          data-testid="lookup-phone-input"
          type="text"
          placeholder="e.g. 0901234567"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          style={{
            flex: 1, padding: '0.6rem 0.75rem',
            border: '1.5px solid #CDD8DB', borderRadius: '8px',
            fontSize: '0.95rem', outline: 'none',
          }}
        />
        <button
          data-testid="lookup-submit"
          type="submit"
          disabled={loading}
          style={{
            padding: '0.6rem 1.5rem', background: '#06D6A0', color: '#073B4C',
            border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.95rem',
          }}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

      {error && <p style={{ color: '#EF476F', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>}

      {orders !== null && orders.length === 0 && (
        <p style={{ color: '#8aabb5', textAlign: 'center', marginTop: '2rem' }}>
          No orders found for this phone number.
        </p>
      )}

      {orders && orders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {orders.map(o => (
            <div key={o.id} style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1rem', color: '#073B4C' }}>
                    {o.code}
                  </span>
                  <p style={{ fontSize: '0.8rem', color: '#8aabb5', marginTop: '0.2rem' }}>
                    {o.created_at ? new Date(o.created_at).toLocaleDateString('vi-VN') : ''}
                  </p>
                </div>
                <span style={{
                  background: (STATUS_COLOR[o.status] ?? '#CDD8DB') + '22',
                  color: STATUS_COLOR[o.status] ?? '#555',
                  borderRadius: '4px', padding: '3px 10px',
                  fontSize: '0.8rem', fontWeight: 700,
                }}>
                  {o.status}
                </span>
              </div>

              <div style={{ borderTop: '1px solid #F0F4F5', paddingTop: '0.75rem' }}>
                {o.items?.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.25rem' }}>
                    <span>{item.product_name} × {item.quantity}</span>
                    <MoneyAmount amount={item.unit_price * item.quantity} />
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #F0F4F5' }}>
                  <span>Total</span>
                  <MoneyAmount amount={o.total} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
