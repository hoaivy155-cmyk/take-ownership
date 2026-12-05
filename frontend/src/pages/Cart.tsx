import { useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import MoneyAmount from '../components/MoneyAmount'
import { calcShipping, SHIPPING_THRESHOLD } from '../utils'

export default function Cart() {
  const { items, updateQty, removeItem } = useCart()
  const navigate = useNavigate()

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  if (items.length === 0) return (
    <div style={{ maxWidth: '600px', margin: '4rem auto', padding: '2rem', textAlign: 'center' }}>
      <p style={{ color: '#8aabb5', marginBottom: '1.5rem' }}>Your cart is empty.</p>
      <button onClick={() => navigate('/')} style={btnPrimary}>Browse devices</button>
    </div>
  )

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '1.5rem', color: '#073B4C' }}>Cart</h1>
      <div style={{ background: '#fff', borderRadius: '12px', padding: '1rem', marginBottom: '1rem' }}>
        {items.map(item => (
          <div key={item.product_id} data-testid={`cart-item-${item.product_id}`}
            style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #F0F4F5' }}>
            <div style={{ width: '60px', height: '60px', background: '#F0F4F5', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
              {item.image ? <img src={`/images/${item.image.replace('images/', '')}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📦</div>}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.2rem' }}>{item.name}</p>
              <MoneyAmount amount={item.price} style={{ fontSize: '0.85rem', color: '#073B4C' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #CDD8DB', borderRadius: '8px', overflow: 'hidden' }}>
              <button onClick={() => updateQty(item.product_id, item.quantity - 1)}
                style={{ padding: '0.3rem 0.7rem', background: 'none', border: 'none', fontSize: '1rem', color: '#073B4C' }}>−</button>
              <span data-testid={`cart-qty-${item.product_id}`} style={{ padding: '0 0.5rem', fontFamily: 'var(--font-mono)', fontWeight: 600, fontSize: '0.9rem' }}>{item.quantity}</span>
              <button onClick={() => updateQty(item.product_id, Math.min(item.quantity + 1, item.stock))}
                style={{ padding: '0.3rem 0.7rem', background: 'none', border: 'none', fontSize: '1rem', color: '#073B4C' }}>+</button>
            </div>
            <div style={{ minWidth: '90px', textAlign: 'right' }}>
              <MoneyAmount amount={item.price * item.quantity} style={{ fontWeight: 700 }} />
            </div>
            <button data-testid={`remove-item-${item.product_id}`} onClick={() => removeItem(item.product_id)}
              style={{ background: 'none', border: 'none', color: '#EF476F', fontSize: '1.1rem', padding: '0.2rem' }}>×</button>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span>Subtotal</span>
          <MoneyAmount amount={subtotal} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#555' }}>
          <span>Shipping {subtotal >= SHIPPING_THRESHOLD ? '(free)' : ''}</span>
          <MoneyAmount amount={shipping} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem', borderTop: '1px solid #F0F4F5', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
          <span>Total</span>
          <MoneyAmount amount={total} />
        </div>
        <button data-testid="checkout-button" onClick={() => navigate('/checkout')}
          style={{ ...btnPrimary, width: '100%', marginTop: '1rem' }}>
          Checkout
        </button>
      </div>
    </div>
  )
}

const btnPrimary: React.CSSProperties = {
  padding: '0.65rem 1.5rem',
  background: '#06D6A0',
  color: '#073B4C',
  border: 'none',
  borderRadius: '8px',
  fontWeight: 700,
  fontSize: '0.95rem',
}
