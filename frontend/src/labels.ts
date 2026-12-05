import type { Category, Grade } from './api'

// Texts live in locales/*/common.json under grade.<code> and category.<slug>.
export const GRADES: Grade[] = ['A', 'B', 'C', 'Parts']
export const CATEGORIES: Category[] = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']

export const GRADE_CLASS: Record<Grade, string> = {
  A: 'bg-grade-a text-grade-a-foreground',
  B: 'bg-grade-b text-grade-b-foreground',
  C: 'bg-grade-c text-grade-c-foreground',
  Parts: 'bg-grade-parts text-grade-parts-foreground',
}
