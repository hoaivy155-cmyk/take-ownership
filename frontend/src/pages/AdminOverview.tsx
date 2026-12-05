import { useEffect, useState } from 'react'
import { getOrders, getProducts, Order, Product } from '../api'
import MoneyAmount from '../components/MoneyAmount'

export default function AdminOverview() {
  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    Promise.all([getOrders(), getProducts()]).then(([o, p]) => {
      setOrders(o)
      setProducts(p)
      setLoaded(true)
    })
  }, [])

  const activeOrders = orders.filter(o => o.status !== 'Cancelled')
  const revenue = activeOrders.reduce((s, o) => s + o.total, 0)
  const lowStock = products.filter(p => p.stock <= 3).sort((a, b) => a.stock - b.stock)

  if (!loaded) return <div style={{ padding: '2rem', textAlign: 'center', color: '#8aabb5' }}>Loading…</div>

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '1.5rem', color: '#073B4C' }}>Overview</h1>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard label="Total Revenue" color="#06D6A0">
          <MoneyAmount amount={revenue} style={{ fontSize: '1.6rem', fontWeight: 700, color: '#073B4C' }} />
          <p style={{ fontSize: '0.8rem', color: '#555', marginTop: '0.25rem' }}>Excluding cancelled orders</p>
        </StatCard>

        <StatCard label="Total Orders" color="#FFC145">
          <p style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#073B4C' }}>
            {orders.length}
          </p>
          <p style={{ fontSize: '0.8rem', color: '#555', marginTop: '0.25rem' }}>{activeOrders.length} active</p>
        </StatCard>

        <StatCard label="Low Stock" color="#EF476F">
          <p style={{ fontSize: '2rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: '#073B4C' }}>
            {lowStock.length}
          </p>
          <p style={{ fontSize: '0.8rem', color: '#555', marginTop: '0.25rem' }}>Products with stock ≤ 3</p>
        </StatCard>
      </div>

      {/* Low stock table */}
      {lowStock.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.75rem', color: '#073B4C' }}>
            Low Stock Devices
          </h2>
          <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: '#F0F4F5' }}>
                  {['Product', 'Category', 'Grade', 'Stock'].map(h => (
                    <th key={h} style={{ padding: '0.65rem 1rem', textAlign: 'left', fontWeight: 600, color: '#073B4C', fontSize: '0.8rem' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lowStock.map(p => (
                  <tr key={p.id} style={{ borderTop: '1px solid #F0F4F5' }}>
                    <td style={{ padding: '0.65rem 1rem', fontWeight: 600 }}>{p.name}</td>
                    <td style={{ padding: '0.65rem 1rem', color: '#555', textTransform: 'capitalize' }}>{p.category}</td>
                    <td style={{ padding: '0.65rem 1rem' }}>{p.grade}</td>
                    <td style={{ padding: '0.65rem 1rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: p.stock === 0 ? '#EF476F' : '#FFC145' }}>
                      {p.stock === 0 ? 'Sold out' : p.stock}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, color, children }: { label: string; color: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', borderTop: `3px solid ${color}` }}>
      <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#8aabb5', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
      {children}
    </div>
  )
}
