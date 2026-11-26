import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '../../app/store'
import type { CartItem } from '../../types'

export const selectCartItems = (state: RootState): CartItem[] => state.cart.items

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
)

export const selectCartTotal = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.price * item.quantity, 0),
)
