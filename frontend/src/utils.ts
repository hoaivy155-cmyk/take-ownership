export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN').replace(/\./g, '.') + ' ₫'
}

export const GRADE_LABEL: Record<string, string> = {
  A: 'Like new',
  B: 'Light wear',
  C: 'Visible wear',
  Parts: 'For parts',
}

export const GRADE_COLOR: Record<string, string> = {
  A: '#06D6A0',
  B: '#FFC145',
  C: '#F78C6B',
  Parts: '#EF476F',
}

export const CATEGORY_LABEL: Record<string, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Phone',
  'may-tinh-bang': 'Tablet',
  'phu-kien': 'Accessory',
}

export const SHIPPING_THRESHOLD = 500_000
export const SHIPPING_FEE = 30_000

export function calcShipping(subtotal: number): number {
  return subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
}
