const BASE = ''

export interface Product {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: number
  code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  subtotal: number
  shipping_fee: number
  total: number
  status: string
  created_at: string
  items: OrderItem[]
}

export interface CreateOrderPayload {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  items: { product_id: string; quantity: number }[]
}

export async function getProducts(params?: {
  search?: string
  category?: string
  grade?: string
  sort?: string
}): Promise<Product[]> {
  const q = new URLSearchParams()
  if (params?.search) q.set('search', params.search)
  if (params?.category) q.set('category', params.category)
  if (params?.grade) q.set('grade', params.grade)
  if (params?.sort) q.set('sort', params.sort)
  const r = await fetch(`${BASE}/products?${q}`)
  return r.json()
}

export async function getProduct(id: string): Promise<Product> {
  const r = await fetch(`${BASE}/products/${id}`)
  if (!r.ok) throw new Error('Product not found')
  return r.json()
}

export async function createProduct(data: Partial<Product>): Promise<Product> {
  const r = await fetch(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!r.ok) throw new Error(await r.text())
  return r.json()
}

export async function updateProduct(id: string, data: Partial<Product>): Promise<Product> {
  const r = await fetch(`${BASE}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!r.ok) throw new Error(await r.text())
  return r.json()
}

export async function deleteProduct(id: string): Promise<void> {
  await fetch(`${BASE}/products/${id}`, { method: 'DELETE' })
}

export async function listImages(): Promise<string[]> {
  const r = await fetch(`${BASE}/products/images`)
  return r.json()
}

export async function getOrders(phone?: string): Promise<Order[]> {
  const q = phone ? `?phone=${encodeURIComponent(phone)}` : ''
  const r = await fetch(`${BASE}/orders${q}`)
  return r.json()
}

export async function getOrder(code: string): Promise<Order> {
  const r = await fetch(`${BASE}/orders/${code}`)
  return r.json()
}

export async function createOrder(data: CreateOrderPayload): Promise<Order> {
  const r = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!r.ok) {
    const err = await r.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || 'Order failed')
  }
  return r.json()
}

export async function updateOrderStatus(code: string, status: string): Promise<Order> {
  const r = await fetch(`${BASE}/orders/${code}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!r.ok) throw new Error(await r.text())
  return r.json()
}
