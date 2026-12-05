import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { cn } from '@/lib/utils'

export default function QuantitySelect({ label, max, value, onChange, className }: {
  label: string
  max: number
  value: number
  onChange: (quantity: number) => void
  className?: string
}) {
  return (
    <NativeSelect
      // NativeSelect puts className on its wrapper, so size the inner select from there.
      className={cn('font-mono tabular-nums [&_select]:h-11 [&_select]:rounded-xl [&_select]:pl-4 [&_select]:text-base', className)}
      aria-label={label}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    >
      {Array.from({ length: max }, (_, i) => (
        <NativeSelectOption key={i + 1}>{i + 1}</NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
