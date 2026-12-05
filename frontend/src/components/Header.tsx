
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { useAuth } from '../contexts/AuthContext'

export default function Header() {
  const { totalCount } = useCart()
  const { user, loading, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const linkStyle = {
    color: '#CDD8DB',
    fontSize: '0.9rem',
  }

  async function handleLogout() {
    try {
      await logout()
      navigate('/', { replace: true })
    } catch {
      alert('Could not log out. Please try again.')
    }
  }

  return (
    <header style={{
      background: '#073B4C',
      color: '#CDD8DB',
      padding: '0 2rem',
      minHeight: '56px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>

      <Link
        to={isAdmin ? '/admin' : '/'}
        style={{
          fontWeight: 700,
          fontSize: '1.2rem',
          color: '#06D6A0',
          letterSpacing: '-0.02em',
        }}
      >
        Take Ownership
      </Link>

      <nav style={{
        display: 'flex',
        gap: '1.25rem',
        alignItems: 'center',
        flexWrap: 'wrap',
      }}>

        {!loading && (
          <>
            {isAdmin ? (
              <>
                <Link to="/admin" style={linkStyle}>
                  Overview
                </Link>

                <Link to="/admin/products" style={linkStyle}>
                  Products
                </Link>

                <Link to="/admin/orders" style={linkStyle}>
                  Orders
                </Link>
              </>
            ) : (
              <>
                <Link to="/" style={linkStyle}>
                  Shop
                </Link>

                <Link to="/orders" style={linkStyle}>
                  {user ? 'My Orders' : 'Track Order'}
                </Link>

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
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  Cart

                  <span
                    data-testid="cart-count"
                    style={{
                      background: '#073B4C',
                      color: '#06D6A0',
                      borderRadius: '50%',
                      width: '22px',
                      height: '22px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {totalCount}
                  </span>
                </button>
              </>
            )}

            {user ? (
              <>
                <span style={{ color: '#06D6A0' }}>
                  {user.name}
                </span>

                <button
                  onClick={handleLogout}
                  style={{
                    background: 'transparent',
                    color: '#CDD8DB',
                    border: '1px solid #CDD8DB',
                    borderRadius: '8px',
                    padding: '0.4rem 0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" style={linkStyle}>
                  Login
                </Link>

                <Link to="/register" style={{
                  ...linkStyle,
                  color: '#06D6A0',
                  fontWeight: 600,
                }}>
                  Register
                </Link>
              </>
            )}
          </>
        )}
      </nav>
    </header>
  )
}
