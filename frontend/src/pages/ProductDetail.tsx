import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, Product } from '../api'
import { useCart } from '../CartContext'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import MoneyAmount from '../components/MoneyAmount'
import { GRADE_LABEL, CATEGORY_LABEL } from '../utils'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addItem: addToCart, updateQty, items } = useCart()
  const { addItem: recordView } = useRecentlyViewed()
  const navigate = useNavigate()

  useEffect(() => {
    if (id) getProduct(id).then(p => {
      setProduct(p)
      recordView({ id: p.id, name: p.name, price: p.price, image: p.image, grade: p.grade })
    }).catch(() => navigate('/'))
  }, [id])

  if (!product) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>

  const inCart = items.find(i => i.product_id === product.id)
  const maxQty = product.stock
  const soldOut = product.stock === 0

  const handleAddToCart = () => {
    if (soldOut) return
    addToCart({
      product_id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
    })
    if (inCart) {
      updateQty(product.id, Math.min((inCart.quantity) + qty, maxQty))
    }
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1rem' }}>
      <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#118AB2', marginBottom: '1rem', fontSize: '0.9rem' }}>
        ← Back
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', background: '#fff', borderRadius: '16px', padding: '2rem' }}>
        {/* Image */}
        <div style={{ background: '#F0F4F5', borderRadius: '12px', overflow: 'hidden', aspectRatio: '4/3' }}>
          {product.image ? (
            <img src={`/images/${product.image.replace('images/', '')}`} alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', color: '#CDD8DB' }}>📦</div>
          )}
        </div>

        {/* Info */}
        <div>
          <div style={{ marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', color: '#8aabb5' }}>{CATEGORY_LABEL[product.category] ?? product.category}</span>
          </div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.75rem', color: '#073B4C' }}>{product.name}</h1>
          <div style={{ marginBottom: '0.75rem' }}><GradeBadge grade={product.grade} /></div>
          <p style={{ fontSize: '0.85rem', color: '#555', marginBottom: '1rem', lineHeight: 1.6 }}>
            Grade {product.grade}: {GRADE_LABEL[product.grade]}
          </p>

          {product.battery !== null && (
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ fontSize: '0.8rem', color: '#073B4C', fontWeight: 600, marginBottom: '0.3rem' }}>Battery health</p>
              <BatteryBar value={product.battery} />
            </div>
          )}

          <MoneyAmount amount={product.price} style={{ fontSize: '1.6rem', fontWeight: 700, display: 'block', marginBottom: '0.5rem' }} />

          <p data-testid="stock-status" style={{ fontSize: '0.85rem', color: soldOut ? '#EF476F' : '#06D6A0', fontWeight: 600, marginBottom: '1rem' }}>
            {soldOut ? 'Sold out' : `${product.stock} in stock`}
          </p>

          <p style={{ fontSize: '0.9rem', color: '#444', lineHeight: 1.6, marginBottom: '1.5rem' }}>{product.description}</p>

          {!soldOut && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #CDD8DB', borderRadius: '8px', overflow: 'hidden' }}>
                <button data-testid="qty-decrease" onClick={() => setQty(q => Math.max(1, q - 1))}
                  style={{ padding: '0.5rem 0.9rem', background: 'none', border: 'none', fontSize: '1rem', color: '#073B4C' }}>−</button>
                <span data-testid="qty-value" style={{ padding: '0 0.75rem', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{qty}</span>
                <button data-testid="qty-increase" onClick={() => setQty(q => Math.min(maxQty, q + 1))}
                  style={{ padding: '0.5rem 0.9rem', background: 'none', border: 'none', fontSize: '1rem', color: '#073B4C' }}>+</button>
              </div>
              <button data-testid="add-to-cart-button" onClick={handleAddToCart}
                style={{
                  flex: 1, padding: '0.6rem 1.2rem', background: '#06D6A0', color: '#073B4C',
                  border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.95rem',
                }}>
                {added ? 'Added ✓' : 'Add to Cart'}
              </button>
            </div>
          )}

          {inCart && (
            <p style={{ fontSize: '0.8rem', color: '#118AB2' }}>In cart: {inCart.quantity} item(s)</p>
          )}
        </div>
      </div>
    </div>
  )
}
