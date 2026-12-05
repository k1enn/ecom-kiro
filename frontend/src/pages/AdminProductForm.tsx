import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CircleAlert, Info, LoaderCircle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ApiError, getImages, saveProduct, useProducts, type Product, type ProductIn } from '../api'
import Photo from '../components/Photo'
import { CATEGORIES, GRADES } from '../labels'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel, FieldTitle } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import AdminNav, { AdminError, AdminLoading, BIG_BUTTON, CARD, ENTER } from './AdminNav'

type Values = Omit<ProductIn, 'image'> & { image: string }

const INPUT = 'h-11 rounded-xl px-3.5 text-base md:text-base'
const SELECT = 'w-full [&>select]:h-11 [&>select]:rounded-xl [&>select]:pl-3.5 [&>select]:text-base'

export default function AdminProductForm() {
  const { t } = useTranslation('admin')
  const { id } = useParams()
  const products = useProducts()
  const images = useQuery({ queryKey: ['images'], queryFn: getImages })
  const product = products.data?.find((p) => p.id === id)
  const title = product ? t('form.editTitle', { name: product.name }) : t('form.addTitle')

  if (products.data && images.data && !(id && !product)) {
    return <ProductForm key={id ?? 'new'} title={title} product={product} images={images.data} />
  }
  return (
    <div className={`space-y-10 ${ENTER}`}>
      <AdminNav title={title} />
      {products.error || images.error ? (
        <AdminError retry={() => { products.refetch(); images.refetch() }} />
      ) : !products.data || !images.data ? (
        <AdminLoading />
      ) : (
        <Alert className="rounded-2xl border-0 p-5 text-base  ">
          <CircleAlert aria-hidden="true" />
          <AlertDescription className="text-base">
            {t('form.notFound')} <Link to="/admin/products">{t('form.back')}</Link>
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-6 gap-x-6 gap-y-5">
      <h2 className="col-span-6 text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

function ProductForm({ title, product, images }: { title: string; product?: Product; images: string[] }) {
  const { t } = useTranslation('admin')
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [failure, setFailure] = useState('')
  const { register, handleSubmit, watch, formState } = useForm<Values>({
    defaultValues: product
      ? { ...product, image: product.image ?? '' }
      : { name: '', category: 'dien-thoai', grade: 'A', battery: 100, price: 0, stock: 1, description: '', image: '' },
  })
  const accessory = watch('category') === 'phu-kien'
  const image = watch('image')

  const onSubmit = async ({ image, battery, ...rest }: Values) => {
    setFailure('')
    try {
      // Accessories have no battery: the field is hidden and the API gets null.
      await saveProduct({ ...rest, battery: accessory ? null : battery, image: image || null }, product?.id)
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      navigate('/admin/products')
    } catch (e) {
      setFailure(e instanceof ApiError && e.status === 422 ? t('form.invalid', { message: e.message }) : t('form.saveError'))
    }
  }

  const number = { valueAsNumber: true } as const
  return (
    <div className={`space-y-10 ${ENTER}`}>
      <AdminNav title={title} />
      <form className={`${CARD} max-w-3xl space-y-10 p-6`} onSubmit={handleSubmit(onSubmit)}>
        <Group title={t('form.groups.details')}>
          <Field className="col-span-4">
            <FieldLabel htmlFor="name">{t('form.name')}</FieldLabel>
            <Input id="name" required className={INPUT} {...register('name')} />
          </Field>
          <Field className="col-span-2">
            <FieldLabel htmlFor="category">{t('form.category')}</FieldLabel>
            <NativeSelect id="category" className={SELECT} {...register('category')}>
              {CATEGORIES.map((c) => <NativeSelectOption key={c} value={c}>{t(`common:category.${c}`)}</NativeSelectOption>)}
            </NativeSelect>
          </Field>
          <Field className="col-span-6">
            <FieldLabel htmlFor="description">{t('form.description')}</FieldLabel>
            <Textarea id="description" rows={4} className="rounded-xl px-3.5 text-base md:text-base" {...register('description')} />
          </Field>
        </Group>

        <Group title={t('form.groups.condition')}>
          <Field className="col-span-3">
            <FieldLabel htmlFor="grade">{t('form.grade')}</FieldLabel>
            <NativeSelect id="grade" className={SELECT} {...register('grade')}>
              {GRADES.map((g) => <NativeSelectOption key={g} value={g}>{g} · {t(`common:grade.${g}.label`)}</NativeSelectOption>)}
            </NativeSelect>
          </Field>
          <Field className="col-span-3">
            {accessory ? (
              <>
                <FieldTitle>{t('form.battery')}</FieldTitle>
                <p className="flex h-11 animate-in items-center gap-2 rounded-xl bg-muted px-3.5 text-sm text-muted-foreground fade-in slide-in-from-top-1 duration-200">
                  <Info aria-hidden="true" className="size-4" />{t('form.noBattery')}
                </p>
              </>
            ) : (
              <>
                <FieldLabel htmlFor="battery">{t('form.battery')}</FieldLabel>
                <Input id="battery" type="number" min={0} max={100} step={1} required aria-describedby="battery-hint" className={`${INPUT} font-mono tabular-nums`} {...register('battery', number)} />
                <FieldDescription id="battery-hint">{t('form.batteryHint')}</FieldDescription>
              </>
            )}
          </Field>
        </Group>

        <Group title={t('form.groups.priceStock')}>
          <Field className="col-span-3">
            <FieldLabel htmlFor="price">{t('form.price')}</FieldLabel>
            <Input id="price" type="number" min={0} step={1} required aria-describedby="price-hint" className={`${INPUT} font-mono tabular-nums`} {...register('price', number)} />
            <FieldDescription id="price-hint">{t('form.priceHint')}</FieldDescription>
          </Field>
          <Field className="col-span-3">
            <FieldLabel htmlFor="stock">{t('form.stock')}</FieldLabel>
            <Input id="stock" type="number" min={0} step={1} required className={`${INPUT} font-mono tabular-nums`} {...register('stock', number)} />
          </Field>
        </Group>

        <Group title={t('form.groups.photo')}>
          <Field className="col-span-4">
            <FieldLabel htmlFor="image">{t('form.photo')}</FieldLabel>
            <NativeSelect id="image" className={SELECT} aria-describedby="image-hint" {...register('image')}>
              <NativeSelectOption value="">{t('common:noPhoto')}</NativeSelectOption>
              {images.map((img) => <NativeSelectOption key={img} value={img}>{img.replace('images/', '')}</NativeSelectOption>)}
            </NativeSelect>
            <FieldDescription id="image-hint">{t('form.photoHint')}</FieldDescription>
          </Field>
          <div className="col-span-2 overflow-hidden rounded-2xl *:rounded-none!">
            <Photo product={{ id: product?.id ?? '', ...watch(), image: image || null }} />
          </div>
        </Group>

        {failure && (
          <Alert variant="destructive" className="animate-in rounded-xl border-0 bg-muted p-4 fade-in slide-in-from-top-1 duration-200">
            <CircleAlert aria-hidden="true" />
            <AlertDescription className="text-base">{failure}</AlertDescription>
          </Alert>
        )}
        <div className="flex gap-3">
          <Button type="submit" disabled={formState.isSubmitting} className={BIG_BUTTON}>
            {formState.isSubmitting && <LoaderCircle aria-hidden="true" className="animate-spin" />}
            {formState.isSubmitting ? t('form.saving') : t('form.save')}
          </Button>
          <Button asChild variant="ghost" className="h-11 rounded-full px-6 text-base transition-colors duration-200">
            <Link to="/admin/products">{t('form.cancel')}</Link>
          </Button>
        </div>
      </form>
    </div>
  )
}
