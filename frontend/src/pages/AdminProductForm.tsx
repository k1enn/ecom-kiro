import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiError, getImages, saveProduct, useProducts, type Product, type ProductIn } from '../api'
import { CATEGORIES, GRADES } from '../labels'

type Values = Omit<ProductIn, 'image'> & { image: string }

export default function AdminProductForm() {
  const { id } = useParams()
  const products = useProducts()
  const images = useQuery({ queryKey: ['images'], queryFn: getImages })

  if (products.error || images.error) return <main><p>Could not load the form data.</p></main>
  if (!products.data || !images.data) return <main><p>Loading…</p></main>
  const product = products.data.find((p) => p.id === id)
  if (id && !product) return <main><p>Product not found.</p></main>

  return <ProductForm key={id ?? 'new'} product={product} images={images.data} />
}

function ProductForm({ product, images }: { product?: Product; images: string[] }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [failure, setFailure] = useState('')
  const { register, handleSubmit, watch, formState } = useForm<Values>({
    defaultValues: product
      ? { ...product, image: product.image ?? '' }
      : { name: '', category: 'dien-thoai', grade: 'A', battery: 100, price: 0, stock: 1, description: '', image: '' },
  })
  const accessory = watch('category') === 'phu-kien'

  const onSubmit = async ({ image, battery, ...rest }: Values) => {
    setFailure('')
    try {
      await saveProduct({ ...rest, battery: accessory ? null : battery, image: image || null }, product?.id)
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      navigate('/admin/products')
    } catch (e) {
      setFailure(e instanceof ApiError && e.status === 422 ? `Please check the form. ${e.message}` : 'Could not save the product.')
    }
  }

  const number = { valueAsNumber: true } as const
  return (
    <main>
      <h1>{product ? `Edit ${product.name}` : 'Add product'}</h1>
      <form className="panel form" onSubmit={handleSubmit(onSubmit)}>
        <label>Name<input required {...register('name')} /></label>
        <label>
          Category
          <select {...register('category')}>
            {Object.entries(CATEGORIES).map(([slug, label]) => <option key={slug} value={slug}>{label}</option>)}
          </select>
        </label>
        <label>
          Grade
          <select {...register('grade')}>
            {Object.entries(GRADES).map(([g, { label }]) => <option key={g} value={g}>{g} · {label}</option>)}
          </select>
        </label>
        {!accessory && (
          <label>Battery (%)<input type="number" min={0} max={100} required {...register('battery', number)} /></label>
        )}
        <label>Price (₫)<input type="number" min={0} required {...register('price', number)} /></label>
        <label>Stock<input type="number" min={0} required {...register('stock', number)} /></label>
        <label>Description<textarea rows={4} {...register('description')} /></label>
        <label>
          Photo
          <select {...register('image')}>
            <option value="">No photo</option>
            {images.map((img) => <option key={img} value={img}>{img.replace('images/', '')}</option>)}
          </select>
        </label>
        {failure && <p className="problem" role="alert">{failure}</p>}
        <button type="submit" disabled={formState.isSubmitting}>Save</button>
      </form>
    </main>
  )
}
