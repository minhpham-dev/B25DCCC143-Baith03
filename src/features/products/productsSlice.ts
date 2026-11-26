import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Product } from '../../types'

const API_URL = 'https://fakestoreapi.com/products'

type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

interface ProductsState {
  items: Product[]
  status: RequestStatus
  error: string | null
  searchTerm: string
}

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
  searchTerm: '',
}

const isProduct = (value: unknown): value is Product => {
  if (typeof value !== 'object' || value === null) return false
  const record: Record<string, unknown> = { ...value }
  return (
    typeof record.id === 'number' &&
    typeof record.title === 'string' &&
    typeof record.price === 'number' &&
    typeof record.description === 'string' &&
    typeof record.category === 'string' &&
    typeof record.image === 'string'
  )
}

export const fetchProducts = createAsyncThunk<
  Product[],
  void,
  { rejectValue: string }
>('products/fetchProducts', async (_, { signal, rejectWithValue }) => {
  try {
    const response = await fetch(API_URL, { signal })
    if (!response.ok) {
      return rejectWithValue(`Không tải được dữ liệu (HTTP ${response.status})`)
    }
    const data: unknown = await response.json()
    if (!Array.isArray(data) || !data.every(isProduct)) {
      return rejectWithValue('Dữ liệu sản phẩm không đúng định dạng')
    }
    return data
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Lỗi không xác định'
    return rejectWithValue(message)
  }
})

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? action.error.message ?? 'Lỗi không xác định'
      })
  },
})

export const { setSearchTerm } = productsSlice.actions
export default productsSlice.reducer
