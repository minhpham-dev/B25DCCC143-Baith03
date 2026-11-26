import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { selectProducts, selectProductsStatus } from '../features/products/productsSelectors'
import { addToCart } from '../features/cart/cartSlice'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const dispatch = useAppDispatch()
  const products = useAppSelector(selectProducts)
  const status = useAppSelector(selectProductsStatus)

  const productId = Number(id)
  const product = Number.isNaN(productId)
    ? undefined
    : products.find((entry) => entry.id === productId)

  if (status === 'loading' || status === 'idle') {
    return <div className="state-box">Đang tải sản phẩm...</div>
  }

  if (!product) {
    return (
      <div className="state-box">
        <h2>Không tìm thấy sản phẩm</h2>
        <Link to="/" className="btn btn-primary">
          Về trang chủ
        </Link>
      </div>
    )
  }

  return (
    <section className="detail">
      <div className="detail-image">
        <img src={product.image} alt={product.title} />
      </div>
      <div className="detail-info">
        <Link to="/" className="back-link">
          ← Quay lại danh sách
        </Link>
        <span className="chip">{product.category}</span>
        <h1>{product.title}</h1>
        <p className="product-price detail-price">${product.price.toFixed(2)}</p>
        <p className="detail-description">{product.description}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => dispatch(addToCart(product))}
        >
          Thêm vào giỏ
        </button>
      </div>
    </section>
  )
}
