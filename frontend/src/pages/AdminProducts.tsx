import { useEffect, useState } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct, listImages, Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import MoneyAmount from '../components/MoneyAmount'
import { CATEGORY_LABEL } from '../utils'

const GRADES = ['A', 'B', 'C', 'Parts']
const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']
const EMPTY: Partial<Product> = { name: '', category: 'laptop', grade: 'A', battery: undefined, price: 0, stock: 0, description: '', image: '' }

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const [error, setError] = useState('')

  const load = () => getProducts().then(setProducts)
  useEffect(() => { load(); listImages().then(setImages) }, [])

  const handleSave = async () => {
    if (!editing) return
    setError('')
    try {
      if (isNew) await createProduct(editing)
      else await updateProduct(editing.id!, editing)
      setEditing(null)
      load()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error saving product')
    }
  }

  const handleDelete = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    await deleteProduct(p.id)
    load()
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#073B4C' }}>Products</h1>
        <button data-testid="add-product-button" onClick={() => { setEditing({ ...EMPTY }); setIsNew(true) }}
          style={btnPrimary}>+ Add product</button>
      </div>

      {/* Modal */}
      {editing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(7,59,76,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', color: '#073B4C' }}>
              {isNew ? 'Add product' : 'Edit product'}
            </h2>
            {(['name', 'description'] as const).map(k => (
              <div key={k} style={{ marginBottom: '0.9rem' }}>
                <label style={labelStyle}>{k.charAt(0).toUpperCase() + k.slice(1)}</label>
                {k === 'description'
                  ? <textarea value={(editing as Record<string, unknown>)[k] as string || ''} rows={3}
                    onChange={e => setEditing(ed => ({ ...ed, [k]: e.target.value }))}
                    style={{ ...inputStyle, resize: 'vertical', display: 'block' }} />
                  : <input value={(editing as Record<string, unknown>)[k] as string || ''} data-testid={`product-field-${k}`}
                    onChange={e => setEditing(ed => ({ ...ed, [k]: e.target.value }))}
                    style={inputStyle} />
                }
              </div>
            ))}
            <div style={{ marginBottom: '0.9rem' }}>
              <label style={labelStyle}>Category</label>
              <select value={editing.category || ''} onChange={e => setEditing(ed => ({ ...ed, category: e.target.value }))} style={inputStyle}>
                {CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '0.9rem' }}>
              <label style={labelStyle}>Grade</label>
              <select value={editing.grade || ''} data-testid="product-field-grade" onChange={e => setEditing(ed => ({ ...ed, grade: e.target.value }))} style={inputStyle}>
                {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            {editing.category !== 'phu-kien' && (
              <div style={{ marginBottom: '0.9rem' }}>
                <label style={labelStyle}>Battery %</label>
                <input type="number" min={0} max={100} value={editing.battery ?? ''} data-testid="product-field-battery"
                  onChange={e => setEditing(ed => ({ ...ed, battery: e.target.value === '' ? undefined : Number(e.target.value) }))}
                  style={inputStyle} />
              </div>
            )}
            {(['price', 'stock'] as const).map(k => (
              <div key={k} style={{ marginBottom: '0.9rem' }}>
                <label style={labelStyle}>{k.charAt(0).toUpperCase() + k.slice(1)}{k === 'price' ? ' (VND)' : ''}</label>
                <input type="number" min={0} value={(editing as Record<string, unknown>)[k] as number || 0} data-testid={`product-field-${k}`}
                  onChange={e => setEditing(ed => ({ ...ed, [k]: Number(e.target.value) }))} style={inputStyle} />
              </div>
            ))}
            <div style={{ marginBottom: '0.9rem' }}>
              <label style={labelStyle}>Image</label>
              <select value={editing.image || ''} onChange={e => setEditing(ed => ({ ...ed, image: e.target.value || null }))} style={inputStyle}>
                <option value="">No image (placeholder)</option>
                {images.map(img => <option key={img} value={`images/${img}`}>{img}</option>)}
              </select>
            </div>
            {error && <p style={{ color: '#EF476F', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{error}</p>}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setEditing(null)} style={btnSecondary}>Cancel</button>
              <button data-testid="save-product-button" onClick={handleSave} style={btnPrimary}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ background: '#F0F4F5' }}>
              {['Product', 'Category', 'Grade', 'Battery', 'Price', 'Stock', ''].map(h => (
                <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, color: '#073B4C', fontSize: '0.8rem' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ borderTop: '1px solid #F0F4F5' }}>
                <td style={{ padding: '0.7rem 1rem', fontWeight: 600 }}>{p.name}</td>
                <td style={{ padding: '0.7rem 1rem', color: '#555' }}>{CATEGORY_LABEL[p.category] ?? p.category}</td>
                <td style={{ padding: '0.7rem 1rem' }}><GradeBadge grade={p.grade} /></td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                <td style={{ padding: '0.7rem 1rem' }}><MoneyAmount amount={p.price} /></td>
                <td style={{ padding: '0.7rem 1rem', fontFamily: 'var(--font-mono)' }}>{p.stock}</td>
                <td style={{ padding: '0.7rem 1rem', display: 'flex', gap: '0.5rem' }}>
                  <button data-testid={`edit-product-${p.id}`} onClick={() => { setEditing({ ...p }); setIsNew(false) }} style={btnSmall}>Edit</button>
                  <button data-testid={`delete-product-${p.id}`} onClick={() => handleDelete(p)} style={{ ...btnSmall, background: '#FFF0F0', color: '#EF476F' }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const btnPrimary: React.CSSProperties = { padding: '0.5rem 1.2rem', background: '#06D6A0', color: '#073B4C', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem' }
const btnSecondary: React.CSSProperties = { padding: '0.5rem 1.2rem', background: '#F0F4F5', color: '#073B4C', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.9rem' }
const btnSmall: React.CSSProperties = { padding: '0.3rem 0.7rem', background: '#F0F4F5', color: '#073B4C', border: 'none', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600 }
const labelStyle: React.CSSProperties = { display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.25rem', color: '#073B4C' }
const inputStyle: React.CSSProperties = { width: '100%', padding: '0.5rem 0.75rem', border: '1.5px solid #CDD8DB', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box' }
