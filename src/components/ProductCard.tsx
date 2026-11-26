import { Link } from 'react-router-dom'
import { useAppDispatch } from '../app/hooks'
import { addToCart } from '../features/cart/cartSlice'
import type { Product } from '../types'

interface ProductCardProps {
  product: Product
}

const formatPrice = (value: number): string => `$${value.toFixed(2)}`

export default function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch()

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-link">
        <img className="product-image" src={product.image} alt={product.title} loading="lazy" />
      </Link>
      <div className="product-body">
        <h3 className="product-title">
          <Link to={`/products/${product.id}`}>{product.title}</Link>
        </h3>
        <p className="product-price">{formatPrice(product.price)}</p>
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => dispatch(addToCart(product))}
        >
          Thêm vào giỏ
        </button>
      </div>
    </article>
  )
}
