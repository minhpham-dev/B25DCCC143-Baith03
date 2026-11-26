import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { fetchProducts, setSearchTerm } from '../features/products/productsSlice'
import {
  selectFilteredProducts,
  selectProductsError,
  selectProductsStatus,
  selectProducts,
  selectSearchTerm,
} from '../features/products/productsSelectors'
import ProductCard from '../components/ProductCard'

export default function HomePage() {
  const dispatch = useAppDispatch()
  const products = useAppSelector(selectProducts)
  const status = useAppSelector(selectProductsStatus)
  const error = useAppSelector(selectProductsError)
  const searchTerm = useAppSelector(selectSearchTerm)
  const filtered = useAppSelector(selectFilteredProducts)

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchProducts())
    }
  }, [dispatch, status])

  const retry = () => {
    void dispatch(fetchProducts())
  }

  return (
    <section>
      <div className="page-head">
        <h1>Sản phẩm</h1>
        <input
          type="search"
          className="search-input"
          placeholder="Tìm kiếm theo tên sản phẩm..."
          value={searchTerm}
          onChange={(event) => dispatch(setSearchTerm(event.target.value))}
          aria-label="Tìm kiếm sản phẩm"
        />
      </div>

      {status === 'loading' && (
        <div className="product-grid" aria-busy="true">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="skeleton-card" />
          ))}
        </div>
      )}

      {status === 'failed' && (
        <div className="state-box state-error">
          <p>Không tải được sản phẩm: {error}</p>
          <button type="button" className="btn btn-primary" onClick={retry}>
            Thử lại
          </button>
        </div>
      )}

      {status === 'succeeded' && filtered.length === 0 && (
        <div className="state-box">
          <p>
            {products.length === 0
              ? 'Chưa có sản phẩm nào.'
              : `Không tìm thấy sản phẩm phù hợp với "${searchTerm}".`}
          </p>
        </div>
      )}

      {status === 'succeeded' && filtered.length > 0 && (
        <div className="product-grid">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
