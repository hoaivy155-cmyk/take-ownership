import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../CartContext'
import { createOrder } from '../api'
import MoneyAmount from '../components/MoneyAmount'
import { calcShipping } from '../utils'

interface FormData {
  name: string
  phone: string
  email: string
  address: string
}
interface FormErrors {
  name?: string
  phone?: string
  email?: string
  address?: string
}

function validatePhone(p: string) {
  return /^0\d{9}$/.test(p)
}
function validateEmail(e: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
}

export default function Checkout() {
  const { items, clearCart } = useCart()
  const navigate = useNavigate()
  const [form, setForm] = useState<FormData>({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = calcShipping(subtotal)
  const total = subtotal + shipping

  const validate = (): boolean => {
    const e: FormErrors = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.phone.trim()) e.phone = 'Phone is required'
    else if (!validatePhone(form.phone)) e.phone = 'Phone must be 10 digits starting with 0'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!validateEmail(form.email)) e.email = 'Invalid email address'
    if (!form.address.trim()) e.address = 'Address is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    setApiError('')
    try {
      const order = await createOrder({
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email,
        customer_address: form.address,
        items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
      })
      clearCart()
      navigate('/confirmation', { state: { order } })
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) {
    navigate('/')
    return null
  }

  const field = (key: keyof FormData, label: string, type = 'text') => (
    <div style={{ marginBottom: '1rem' }}>
      <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.3rem', color: '#073B4C' }}>{label}</label>
      <input
        data-testid={`checkout-${key}`}
        type={type}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        style={{
          width: '100%', padding: '0.6rem 0.75rem',
          border: `1.5px solid ${errors[key] ? '#EF476F' : '#CDD8DB'}`,
          borderRadius: '8px', fontSize: '0.95rem', outline: 'none',
        }}
      />
      {errors[key] && <p style={{ color: '#EF476F', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors[key]}</p>}
    </div>
  )

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '1.5rem', color: '#073B4C' }}>Checkout</h1>
      <form onSubmit={handleSubmit} data-testid="checkout-form" noValidate>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: '#073B4C' }}>Contact info</h2>
          {field('name', 'Full name')}
          {field('phone', 'Phone number')}
          {field('email', 'Email', 'email')}
          {field('address', 'Delivery address')}
        </div>

        {/* Order summary */}
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', marginBottom: '1rem' }}>
          {items.map(i => (
            <div key={i.product_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
              <span>{i.name} × {i.quantity}</span>
              <MoneyAmount amount={i.price * i.quantity} />
            </div>
          ))}
          <div style={{ borderTop: '1px solid #F0F4F5', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
              <span>Shipping</span><MoneyAmount amount={shipping} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.1rem' }}>
              <span>Total</span><MoneyAmount amount={total} />
            </div>
          </div>
        </div>

        {apiError && <p style={{ color: '#EF476F', marginBottom: '1rem', fontSize: '0.9rem' }}>{apiError}</p>}

        <button data-testid="place-order-button" type="submit" disabled={submitting}
          style={{ width: '100%', padding: '0.8rem', background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '1rem', opacity: submitting ? 0.7 : 1 }}>
          {submitting ? 'Placing order...' : 'Place order'}
        </button>
      </form>
    </div>
  )
}
