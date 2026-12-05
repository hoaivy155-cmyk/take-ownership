import { useLocation, useNavigate } from 'react-router-dom'
import MoneyAmount from '../components/MoneyAmount'
import { Order } from '../api'

export default function Confirmation() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const order: Order | undefined = state?.order

  if (!order) {
    navigate('/')
    return null
  }

  return (
    <div style={{ maxWidth: '600px', margin: '3rem auto', padding: '2rem 1rem', textAlign: 'center' }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '2.5rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#073B4C', marginBottom: '0.5rem' }}>Order placed!</h1>
        <p style={{ color: '#555', marginBottom: '1.5rem' }}>Thank you, {order.customer_name}.</p>

        <div style={{ background: '#F0F4F5', borderRadius: '8px', padding: '1rem', marginBottom: '1.5rem' }}>
          <p style={{ fontSize: '0.85rem', color: '#555', marginBottom: '0.3rem' }}>Order code</p>
          <p data-testid="order-code" style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1.2rem', color: '#073B4C' }}>
            {order.code}
          </p>
        </div>

        <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
          {order.items?.map(i => (
            <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
              <span>{i.product_name} × {i.quantity}</span>
              <MoneyAmount amount={i.unit_price * i.quantity} />
            </div>
          ))}
          <div style={{ borderTop: '1px solid #CDD8DB', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
              <span>Shipping</span><MoneyAmount amount={order.shipping_fee} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
              <span>Total</span>
              <MoneyAmount amount={order.total} data-testid="order-total" />
            </div>
          </div>
        </div>

        <button onClick={() => navigate('/')}
          style={{ padding: '0.65rem 2rem', background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: '8px', fontWeight: 700 }}>
          Continue shopping
        </button>
      </div>
    </div>
  )
}
