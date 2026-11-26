import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '../../app/store'
import type { Product } from '../../types'

export const selectProducts = (state: RootState): Product[] => state.products.items
export const selectProductsStatus = (state: RootState) => state.products.status
export const selectProductsError = (state: RootState): string | null => state.products.error
export const selectSearchTerm = (state: RootState): string => state.products.searchTerm

export const selectFilteredProducts = createSelector(
  [selectProducts, selectSearchTerm],
  (products, term) => {
    const keyword = term.trim().toLowerCase()
    if (!keyword) return products
    return products.filter((product) => product.title.toLowerCase().includes(keyword))
  },
)
