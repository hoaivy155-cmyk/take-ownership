
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../contexts/AuthContext'
import MoneyAmount from '../components/MoneyAmount'

interface OrderItem {
  product_name: string
  quantity: number
  unit_price: number
}

interface Order {
  code: string
  status: string
  created_at: string
  total: number
  items: OrderItem[]
}

export default function OrderLookup() {
  const { user, loading: authLoading, isCustomer } = useAuth()

  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    setOrders([])
    setSearched(false)
    setError('')

    if (authLoading || !isCustomer) {
      setLoading(false)
      return () => controller.abort()
    }

    async function loadOrders() {
      setLoading(true)

      try {
        const response = await fetch('/orders/mine', {
          credentials: 'include',
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Could not load your orders.')
        }

        const data = await response.json()

        if (!Array.isArray(data)) {
          throw new Error('Invalid order data.')
        }

        setOrders(data)
        setSearched(true)
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load orders.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadOrders()

    return () => controller.abort()
  }, [user?.id, isCustomer, authLoading])

  async function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    setError('')
    setOrders([])
    setSearched(false)
    setLoading(true)

    try {
      const response = await fetch('/orders/lookup', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_code: code.trim(),
          phone: phone.trim(),
        }),
      })

      if (response.status === 404) {
        throw new Error('Order not found. Check your information.')
      }

      if (!response.ok) {
        throw new Error('Could not fetch order.')
      }

      const data = await response.json()

      setOrders([data])
      setSearched(true)

    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Search failed.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return <p>Loading...</p>
  }

  return (
    <div style={{
      maxWidth: '800px',
      margin: '0 auto',
      padding: '2rem 1rem',
    }}>
      <h1>{isCustomer ? 'My Orders' : 'Track Order'}</h1>

      {!isCustomer && (
        <form
          className="auth-form"
          onSubmit={handleSearch}
          style={{ marginBottom: '2rem' }}
        >
          <label>Order code</label>
          <input
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="Enter your order code"
            required
          />

          <label>Phone number</label>
          <input
            data-testid="lookup-phone-input"
            type="tel"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            required
          />

          <button
            data-testid="lookup-submit"
            disabled={loading}
            type="submit"
          >
            {loading ? 'Searching...' : 'Track order'}
          </button>
        </form>
      )}

      {error && (
        <p className="auth-error" role="alert">{error}</p>
      )}

      {loading && <p>Loading orders...</p>}

      {searched && orders.length === 0 && (
        <p>No orders found.</p>
      )}

      {orders.map(order => (
        <div
          key={order.code}
          style={{
            background: '#fff',
            borderRadius: '12px',
            padding: '1.5rem',
            marginBottom: '1rem',
          }}
        >
          <h3>{order.code}</h3>

          <p>Status: <strong>{order.status}</strong></p>

          <p>
            {order.created_at
              ? new Date(order.created_at).toLocaleDateString('vi-VN')
              : ''}
          </p>

          {(order.items ?? []).map((item, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                margin: '8px 0',
              }}
            >
              <span>
                {item.product_name} × {item.quantity}
              </span>

              <MoneyAmount
                amount={item.unit_price * item.quantity}
              />
            </div>
          ))}

          <hr />

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontWeight: 700,
          }}>
            <span>Total</span>
            <MoneyAmount amount={order.total} />
          </div>
        </div>
      ))}
    </div>
  )
}
