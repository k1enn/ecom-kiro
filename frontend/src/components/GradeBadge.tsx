import { useTranslation } from 'react-i18next'
import type { Grade } from '../api'
import { Badge } from '@/components/ui/badge'
import { GRADE_CLASS } from '../labels'

export default function GradeBadge({ grade }: { grade: Grade }) {
  const { t } = useTranslation()
  return (
    <Badge className={`h-auto rounded-md border-transparent px-2.5 py-1 text-xs font-semibold ${GRADE_CLASS[grade]}`}>
      {grade} · {t(`grade.${grade}.label`)}
    </Badge>
  )
}
