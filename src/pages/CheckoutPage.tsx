import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { clearCart } from '../features/cart/cartSlice'
import { selectCartItems, selectCartTotal } from '../features/cart/cartSelectors'
import { useAuth } from '../contexts/AuthContext'

export default function CheckoutPage() {
  const dispatch = useAppDispatch()
  const { user } = useAuth()
  const items = useAppSelector(selectCartItems)
  const total = useAppSelector(selectCartTotal)
  const [orderDone, setOrderDone] = useState(false)

  const placeOrder = () => {
    dispatch(clearCart())
    setOrderDone(true)
  }

  if (orderDone) {
    return (
      <div className="state-box state-success" role="status">
        <h2>🎉 Đặt hàng thành công!</h2>
        <p>Cảm ơn bạn{user ? `, ${user.username}` : ''}. Đơn hàng đang được xử lý.</p>
        <Link to="/" className="btn btn-primary">
          Tiếp tục mua sắm
        </Link>
      </div>
    )
  }

  return (
    <section>
      <h1>Thanh toán</h1>
      {items.length === 0 ? (
        <div className="state-box">
          <p>Giỏ hàng trống, không có gì để thanh toán.</p>
          <Link to="/" className="btn btn-primary">
            Về trang chủ
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {items.map((item) => (
              <div key={item.id} className="cart-row">
                <img className="cart-thumb" src={item.image} alt={item.title} />
                <div className="cart-info">
                  <span className="cart-title">{item.title}</span>
                  <span className="cart-unit">
                    ${item.price.toFixed(2)} × {item.quantity}
                  </span>
                </div>
                <strong className="cart-subtotal">${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <span>Tổng thanh toán</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          <div className="cart-actions">
            <Link to="/cart" className="btn btn-outline">
              Quay lại giỏ hàng
            </Link>
            <button type="button" className="btn btn-primary" onClick={placeOrder}>
              Đặt hàng
            </button>
          </div>
        </>
      )}
    </section>
  )
}
