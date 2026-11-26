import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import {
  removeFromCart,
  updateQuantity,
} from '../features/cart/cartSlice'
import {
  selectCartItems,
  selectCartTotal,
} from '../features/cart/cartSelectors'
import { useAuth } from '../contexts/AuthContext'

export default function CartPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAuth()
  const items = useAppSelector(selectCartItems)
  const total = useAppSelector(selectCartTotal)

  if (items.length === 0) {
    return (
      <div className="state-box">
        <h2>Giỏ hàng đang trống</h2>
        <Link to="/" className="btn btn-primary">
          Mua sắm ngay
        </Link>
      </div>
    )
  }

  const goCheckout = () => {
    navigate(user ? '/checkout' : '/login', { state: { from: { pathname: '/checkout' } } })
  }

  return (
    <section>
      <h1>Giỏ hàng</h1>
      <div className="cart-list">
        {items.map((item) => (
          <div key={item.id} className="cart-row">
            <img className="cart-thumb" src={item.image} alt={item.title} />
            <div className="cart-info">
              <Link to={`/products/${item.id}`} className="cart-title">
                {item.title}
              </Link>
              <span className="cart-unit">${item.price.toFixed(2)}</span>
            </div>
            <div className="quantity">
              <button
                type="button"
                className="btn btn-outline"
                aria-label="Giảm số lượng"
                onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity - 1 }))}
              >
                −
              </button>
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(event) => {
                  const next = Number(event.target.value)
                  if (Number.isNaN(next)) return
                  dispatch(updateQuantity({ id: item.id, quantity: next }))
                }}
                aria-label={`Số lượng ${item.title}`}
              />
              <button
                type="button"
                className="btn btn-outline"
                aria-label="Tăng số lượng"
                onClick={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
              >
                +
              </button>
            </div>
            <strong className="cart-subtotal">${(item.price * item.quantity).toFixed(2)}</strong>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => dispatch(removeFromCart(item.id))}
            >
              Xoá
            </button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <span>Tổng tiền</span>
        <strong>${total.toFixed(2)}</strong>
      </div>
      <div className="cart-actions">
        <Link to="/" className="btn btn-outline">
          Tiếp tục mua sắm
        </Link>
        <button type="button" className="btn btn-primary" onClick={goCheckout}>
          Thanh toán
        </button>
      </div>
    </section>
  )
}
