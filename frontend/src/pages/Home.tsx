import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import MoneyAmount from '../components/MoneyAmount'
import { CATEGORY_LABEL } from '../utils'
import { useRecentlyViewed } from '../hooks/useRecentlyViewed'

const GRADES = ['A', 'B', 'C', 'Parts']
const CATEGORIES = [
  { value: 'laptop', label: 'Laptop' },
  { value: 'dien-thoai', label: 'Phone' },
  { value: 'may-tinh-bang', label: 'Tablet' },
  { value: 'phu-kien', label: 'Accessory' },
]
const SORTS = [
  { value: '', label: 'Default' },
  { value: 'price_asc', label: 'Price ↑' },
  { value: 'price_desc', label: 'Price ↓' },
  { value: 'battery_desc', label: 'Battery ↓' },
]

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const { items: recentItems } = useRecentlyViewed()

  useEffect(() => {
    getProducts({ search, category, grade, sort }).then(setProducts)
  }, [search, category, grade, sort])

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '1.5rem', color: '#073B4C' }}>
        Refurbished Devices
      </h1>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <input
          data-testid="search-input"
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select data-testid="filter-category" value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
        <select data-testid="filter-grade" value={grade} onChange={e => setGrade(e.target.value)} style={inputStyle}>
          <option value="">All grades</option>
          {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
        </select>
        <select data-testid="sort-select" value={sort} onChange={e => setSort(e.target.value)} style={inputStyle}>
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem' }}>
        {products.map(p => (
          <Link key={p.id} to={`/products/${p.id}`} data-testid={`product-card-${p.id}`}
            style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
              background: '#fff', borderRadius: '12px', overflow: 'hidden',
              boxShadow: '0 1px 4px rgba(7,59,76,0.08)', transition: 'transform 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
              onMouseLeave={e => (e.currentTarget.style.transform = '')}>
              <div style={{ position: 'relative', aspectRatio: '4/3', background: '#F0F4F5' }}>
                {p.image ? (
                  <img src={`/images/${p.image.replace('images/', '')}`} alt={p.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#CDD8DB', fontSize: '2rem' }}>📦</div>
                )}
                {p.stock === 0 && (
                  <div style={{
                    position: 'absolute', inset: 0, background: 'rgba(7,59,76,0.6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: '1rem' }}>Sold out</span>
                  </div>
                )}
              </div>
              <div style={{ padding: '0.9rem' }}>
                <div style={{ marginBottom: '0.4rem' }}><GradeBadge grade={p.grade} /></div>
                <h2 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.3rem', lineHeight: 1.3 }}>{p.name}</h2>
                {p.battery !== null && (
                  <p style={{ fontSize: '0.8rem', color: '#118AB2', fontFamily: 'var(--font-mono)', marginBottom: '0.3rem' }}>
                    Battery: {p.battery}%
                  </p>
                )}
                <p style={{ fontSize: '0.75rem', color: '#8aabb5', marginBottom: '0.5rem' }}>
                  {CATEGORY_LABEL[p.category] ?? p.category}
                </p>
                <MoneyAmount amount={p.price} style={{ fontWeight: 700, fontSize: '1rem', color: '#073B4C' }} />
              </div>
            </div>
          </Link>
        ))}
      </div>
      {products.length === 0 && (
        <p style={{ textAlign: 'center', color: '#8aabb5', marginTop: '3rem' }}>No products found.</p>
      )}

      {/* Recently Viewed */}
      {recentItems.length > 0 && !search && !category && !grade && (
        <div style={{ marginTop: '3rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: '#073B4C' }}>
            Recently Viewed
          </h2>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {recentItems.map(item => (
              <Link key={item.id} to={`/products/${item.id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}>
                <div style={{
                  background: '#fff', borderRadius: '10px', padding: '0.75rem 1rem',
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  boxShadow: '0 1px 3px rgba(7,59,76,0.07)', minWidth: '220px',
                }}>
                  <div style={{ width: '44px', height: '44px', background: '#F0F4F5', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
                    {item.image
                      ? <img src={`/images/${item.image.replace('images/', '')}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>📦</div>
                    }
                  </div>
                  <div>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.15rem' }}>{item.name}</p>
                    <GradeBadge grade={item.grade} />
                  </div>
                  <MoneyAmount amount={item.price} style={{ fontSize: '0.85rem', fontWeight: 700, marginLeft: 'auto' }} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '0.5rem 0.75rem',
  border: '1.5px solid #CDD8DB',
  borderRadius: '8px',
  fontSize: '0.9rem',
  background: '#fff',
  color: '#073B4C',
  outline: 'none',
}
