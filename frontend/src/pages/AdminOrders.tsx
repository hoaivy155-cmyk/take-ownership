import { useEffect, useState } from 'react'
import { getOrders, updateOrderStatus, Order } from '../api'
import MoneyAmount from '../components/MoneyAmount'

const STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled']
const STATUS_COLOR: Record<string, string> = {
  New: '#118AB2', Shipping: '#FFC145', Completed: '#06D6A0', Cancelled: '#EF476F',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])

  const load = () => getOrders().then(setOrders)
  useEffect(() => { load() }, [])

  // Poll every 10s so new orders appear without manual refresh
  useEffect(() => {
    const id = setInterval(load, 10000)
    return () => clearInterval(id)
  }, [])

  const handleStatus = async (code: string, status: string) => {
    await updateOrderStatus(code, status)
    load()
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#073B4C' }}>Orders</h1>
        <button onClick={load} style={{ padding: '0.4rem 1rem', background: '#F0F4F5', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.85rem', color: '#073B4C' }}>Refresh</button>
      </div>
      <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: '#F0F4F5' }}>
              {['Order', 'Customer', 'Phone', 'Items', 'Total', 'Status', 'Date', ''].map(h => (
                <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, color: '#073B4C', fontSize: '0.8rem' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id} style={{ borderTop: '1px solid #F0F4F5' }}>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 600 }}>{o.code}</td>
                <td style={{ padding: '0.7rem 1rem' }}>{o.customer_name}</td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{o.customer_phone}</td>
                <td style={{ padding: '0.7rem 1rem', color: '#555' }}>{o.items?.length ?? 0} item(s)</td>
                <td style={{ padding: '0.7rem 1rem' }}><MoneyAmount amount={o.total} /></td>
                <td style={{ padding: '0.7rem 1rem' }}>
                  <span style={{ background: STATUS_COLOR[o.status] + '22', color: STATUS_COLOR[o.status], borderRadius: '4px', padding: '2px 8px', fontSize: '0.8rem', fontWeight: 700 }}>
                    {o.status}
                  </span>
                </td>
                <td style={{ padding: '0.7rem 1rem', fontSize: '0.8rem', color: '#8aabb5' }}>
                  {o.created_at ? new Date(o.created_at).toLocaleDateString('vi-VN') : '—'}
                </td>
                <td style={{ padding: '0.7rem 1rem' }}>
                  <select data-testid={`order-status-${o.code}`} value={o.status}
                    onChange={e => handleStatus(o.code, e.target.value)}
                    style={{ padding: '0.3rem 0.5rem', border: '1.5px solid #CDD8DB', borderRadius: '6px', fontSize: '0.8rem', background: '#fff' }}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: '#8aabb5' }}>No orders yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
