import { expect, test } from 'vitest'
import { formatMoney } from '../src/money'

test('formats VND with dot separators and the dong sign', () => {
  expect(formatMoney(190000)).toBe('190.000 ₫')
})
