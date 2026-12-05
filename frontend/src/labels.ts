import type { Category, Grade } from './api'

export const GRADES: Record<Grade, { label: string; meaning: string; bg: string; fg: string }> = {
  A: { label: 'Like new', meaning: 'Looks and works like new, no visible marks.', bg: '#06D6A0', fg: '#073B4C' },
  B: { label: 'Light wear', meaning: 'Small marks you only see up close. Works fully.', bg: '#FFC145', fg: '#073B4C' },
  C: { label: 'Visible wear', meaning: 'Clear scratches or dents. Works fully.', bg: '#F78C6B', fg: '#073B4C' },
  Parts: { label: 'For parts', meaning: 'Does not work fully. Sold for repair or spare parts.', bg: '#118AB2', fg: '#FFFFFF' },
}

export const CATEGORIES: Record<Category, string> = {
  laptop: 'Laptop',
  'dien-thoai': 'Phone',
  'may-tinh-bang': 'Tablet',
  'phu-kien': 'Accessory',
}

export const batteryText = (battery: number | null) => (battery === null ? 'No battery' : `${battery}%`)
