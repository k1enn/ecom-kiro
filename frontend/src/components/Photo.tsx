import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ImageOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Product } from '../api'

// className goes on the frame. Inside a `group` parent the image zooms a little on hover.
export default function Photo({ product, className }: { product: Product; className?: string }) {
  const { t } = useTranslation()
  const src = product.image && `/${product.image}`
  // Remember which src failed, so a new product with a new photo tries again.
  const [failed, setFailed] = useState<string>()
  return (
    <div className={cn('aspect-[4/3] w-full overflow-hidden rounded-2xl', className)}>
      {src && failed !== src ? (
        <img
          className="size-full object-contain transition-transform duration-300 group-hover:scale-105"
          src={src}
          alt={product.name}
          onError={() => setFailed(src)}
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted text-sm text-muted-foreground">
          <ImageOff aria-hidden className="size-8" />
          {t('noPhoto')}
        </div>
      )}
    </div>
  )
}
