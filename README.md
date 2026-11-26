# ShopMini

Ứng dụng cửa hàng mini xây dựng bằng **React + TypeScript (Vite)**:

- **Context API** — quản lý Theme (sáng/tối) và Auth (đăng nhập giả lập).
- **Redux Toolkit** — quản lý danh sách sản phẩm (gọi API qua `createAsyncThunk`) và giỏ hàng.
- **React Router** — các trang `/`, `/products/:id`, `/cart`, `/login`, `/checkout` (protected), trang 404.
- Dữ liệu sản phẩm lấy từ [Fake Store API](https://fakestoreapi.com/products).

## Chạy dự án

```bash
cd shopmini
npm install
npm run dev      # http://localhost:5173
npm run build    # kiểm tra TypeScript + build production
npm run lint
```

**Đăng nhập:** username bất kỳ (không rỗng), mật khẩu `123456`.

## Cấu trúc thư mục

```
src/
├── app/                 # store.ts (configureStore, RootState, AppDispatch), hooks.ts (useAppDispatch, useAppSelector)
├── features/
│   ├── products/        # productsSlice.ts (createAsyncThunk + status), productsSelectors.ts
│   └── cart/            # cartSlice.ts (addToCart, removeFromCart, updateQuantity, clearCart), cartSelectors.ts
├── contexts/            # ThemeContext.tsx, AuthContext.tsx
├── components/          # Header, ProductCard, ProtectedRoute
├── layouts/             # MainLayout.tsx
├── pages/               # HomePage, ProductDetailPage, CartPage, LoginPage, CheckoutPage, NotFoundPage
├── types/index.ts       # Product, CartItem, User, ThemeName
├── App.tsx              # khai báo Routes
├── main.tsx             # Provider > ThemeProvider > AuthProvider > BrowserRouter
└── index.css            # CSS toàn cục + biến theme sáng/tối
```

---

## Phân loại state: useState, Context hay Redux?

### 1. `useState` — state cục bộ, chỉ một component (hoặc một cụm component) dùng

| Dữ liệu | Vị trí | Lý do |
| --- | --- | --- |
| `theme` | `ThemeProvider` (trong `ThemeContext.tsx`) | Chỉ dùng nội bộ bên trong Provider; được chia sẻ ra ngoài **qua Context**, không phải qua Redux. |
| `user` | `AuthProvider` (trong `AuthContext.tsx`) | Lý do tương tự: state gốc nằm trong Provider, các component khác đọc qua `useAuth()`. |
| `username`, `password`, `error` | `LoginPage.tsx` | Chỉ phục vụ form đăng nhập của riêng trang này, unmount là mất, không ai khác cần. |
| `orderDone` | `CheckoutPage.tsx` | Cờ hiển thị thông báo "Đặt hàng thành công"; chỉ trang thanh toán quan tâm. |

**Lý do chung:** state càng phạm vi hẹp càng dễ hiểu và ít rủi ro. Nếu đưa các giá trị này vào Redux sẽ phải viết action/reducer cho dữ liệu dùng một lần, tăng code mà không có lợi ích gì.

### 2. Context API — state toàn cục nhưng *đơn giản*, ít thay đổi, nhiều nơi cần đọc

| State | Vị trí | Lý do |
| --- | --- | --- |
| `theme` + `toggleTheme` | `ThemeContext` (`useTheme()`) | Hầu hết mọi component đều cần biết theme (Header, layout, ...) nhưng chỉ có **một hành động duy nhất** là bật/tắt. Không có logic bất đồng bộ, không cần devtools, không cần selector — đúng "bài toán" của Context. |
| `user` + `login()` + `logout()` | `AuthContext` (`useAuth()`) | Header, `ProtectedRoute`, Checkout đều cần `user`. Đây là dữ liệu "phiên làm việc" của cả app, thay đổi rất ít (chỉ khi đăng nhập/đăng xuất) nên re-render khi đổi không đáng lo. Auth cũng là mối quan tâm **của tầng app** (giống theme, i18n) hơn là của một feature nghiệp vụ, nên tách khỏi store Redux. |

**Lý do không dùng Redux cho Theme/Auth:** thêm 2 slice + action + selector chỉ để chứa 1 giá trị boolean và 1 object user là dư thừa; Context cho phép gói cả state và hàm hành vi (`toggleTheme`, `login`) vào một API gọn như `useTheme()` / `useAuth()`.

**Lưu ý:** `user` và `theme` không dùng `useState` trực tiếp ở component con — component con chỉ đọc qua custom hook. `theme` được lưu `localStorage` và gắn vào `document.documentElement.dataset.theme` để CSS đổi biến màu; đây là tác dụng phụ nên đặt trong `useEffect` của Provider.

### 3. Redux Toolkit — state nghiệp vụ dùng chung, có logic và cập nhật thường xuyên

| State | Vị trí | Lý do |
| --- | --- | --- |
| `items` (danh sách sản phẩm), `status` (`idle/loading/succeeded/failed`), `error` | `productsSlice` | Dữ liệu bất đồng bộ (gọi API): `createAsyncThunk` giúp chuẩn hoá 3 trạng thái loading/succeeded/failed và gắn `signal` để hủy request. Sản phẩm được nhiều trang dùng (Trang chủ, Chi tiết sản phẩm) nên cần cache chung thay vì mỗi trang tự fetch. Redux DevTools giúp xem rõ chuỗi action `pending/fulfilled/rejected`. |
| `searchTerm` (từ khoá tìm kiếm) | `productsSlice` | Là **bộ lọc của state sản phẩm**: giữ trong Redux để kết hợp với danh sách sản phẩm qua selector `selectFilteredProducts` (memoized bằng `createSelector`) và giữ nguyên khi rời Trang chủ rồi quay lại. |
| `items` (giỏ hàng: `CartItem[]`) | `cartSlice` | Đây là state "xương sống" của app: Header (badge số lượng), Trang chủ/Chi tiết (nút thêm vào giỏ), Giỏ hàng (sửa số lượng), Thanh toán (tổng tiền + xoá giỏ) đều đọc/ghi. Nhiều hành động khác nhau (`addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`) và logic cập nhật (cộng dồn quantity, chặn số lượng < 1) được đặt trong reducer để tập trung một chỗ, dễ test và dễ debug. |

**Selector (dữ liệu phái sinh, không lưu riêng):** tổng số lượng và tổng tiền **không** được lưu trong state mà tính bằng `createSelector` trong `cartSelectors.ts` (`selectCartCount`, `selectCartTotal`). Tính từ state gốc đảm bảo luôn khớp, tránh đồng bộ tay nhiều nguồn sự thật, và `createSelector` memoize kết quả để không tính lại khi `items` không đổi.

### Bảng tóm tắt

| Câu hỏi | Trả lời | Công cụ |
| --- | --- | --- |
| Chỉ 1 component dùng, mất khi unmount? | Có | `useState` |
| Toàn app dùng, đơn giản, ít đổi, chủ yếu là đọc? | Có | Context API |
| Nhiều nơi cùng đọc/ghi, có logic cập nhật, có async/API? | Có | Redux Toolkit |

### Vì sao kết hợp cả hai thay vì chọn một?

- Context giải quyết việc **truyền giá trị xuyên cây component** (theme, user) — đúng sở trường của nó, không cần middleware (thunk), không cần devtools.
- Redux Toolkit giải quyết việc **state nghiệp vụ có luật cập nhật và luồng bất đồng bộ** (sản phẩm, giỏ hàng) — được hưởng lợi từ immutable update qua Immer, `createAsyncThunk`, selector memoized và Redux DevTools.
- Dùng đúng công cụ cho đúng loại state giúp code ngắn gọn hơn và tránh mọi state toàn cục đổ dồn vào một chỗ.
