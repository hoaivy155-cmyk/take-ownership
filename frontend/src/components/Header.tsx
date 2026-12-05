import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'

export default function Header() {
  const { totalCount } = useCart()
  const navigate = useNavigate()

  return (
    <header style={{
      background: '#073B4C',
      color: '#CDD8DB',
      padding: '0 2rem',
      height: '56px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <Link to="/" style={{ fontWeight: 700, fontSize: '1.2rem', color: '#06D6A0', letterSpacing: '-0.02em' }}>
        Take Ownership
      </Link>
      <nav style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
        <Link to="/" style={{ color: '#CDD8DB', fontSize: '0.9rem' }}>Shop</Link>
        <Link to="/orders" style={{ color: '#CDD8DB', fontSize: '0.9rem' }}>My Orders</Link>
        <Link to="/admin" style={{ color: '#CDD8DB', fontSize: '0.9rem' }}>Overview</Link>
        <Link to="/admin/products" style={{ color: '#CDD8DB', fontSize: '0.9rem' }}>Products</Link>
        <Link to="/admin/orders" style={{ color: '#CDD8DB', fontSize: '0.9rem' }}>Orders</Link>
        <button
          data-testid="cart-button"
          onClick={() => navigate('/cart')}
          style={{
            background: '#06D6A0',
            color: '#073B4C',
            border: 'none',
            borderRadius: '20px',
            padding: '0.4rem 1rem',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
          }}>
          Cart
          <span data-testid="cart-count" style={{
            background: '#073B4C',
            color: '#06D6A0',
            borderRadius: '50%',
            width: '22px',
            height: '22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.8rem',
            fontFamily: 'var(--font-mono)',
          }}>{totalCount}</span>
        </button>
      </nav>
    </header>
  )
}
