export default function QuantitySelect({ label, max, value, onChange }: {
  label: string
  max: number
  value: number
  onChange: (quantity: number) => void
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {Array.from({ length: max }, (_, i) => (
        <option key={i + 1}>{i + 1}</option>
      ))}
    </select>
  )
}
