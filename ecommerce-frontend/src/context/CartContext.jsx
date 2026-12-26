import { useCallback, useEffect, useRef, useState } from 'react'

import api from '../services/api'
import { errorMessage } from '../utils/errors'
import { useAuth } from './auth-context'
import { CartContext } from './cart-context'

const EMPTY_CART = {
  items: [],
  total: 0,
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null

  // The cart is stored with its owner, so it can never show for someone else
  const [state, setState] = useState({ owner: null, cart: EMPTY_CART, error: '' })
  const [updating, setUpdating] = useState(false)

  const mine = userId !== null && state.owner === userId
  const cart = mine ? state.cart : EMPTY_CART
  const error = mine ? state.error : ''
  const loading = userId !== null && !mine

  // Prevent simultaneous cart modifications
  const mutationLock = useRef(false)

  const saveCart = useCallback((owner, data) => {
    setState({ owner, cart: data, error: '' })
  }, [])

  const saveError = useCallback((owner, err) => {
    setState((current) => ({
      owner,
      cart: current.owner === owner ? current.cart : EMPTY_CART,
      error: errorMessage(err),
    }))
  }, [])

  // 1. Retrieve cart from Django
  const fetchCart = useCallback(async () => {
    if (userId === null) return

    try {
      const { data } = await api.get('/api/cart/')
      saveCart(userId, data)
      return data
    } catch (err) {
      saveError(userId, err)
      throw err
    }
  }, [userId, saveCart, saveError])

  // Load the cart whenever someone signs in
  useEffect(() => {
    if (userId === null) return

    api.get('/api/cart/')
      .then(({ data }) => saveCart(userId, data))
      .catch((err) => saveError(userId, err))
  }, [userId, saveCart, saveError])

  // Common function for cart modifications
  const runCartMutation = async (request) => {
    if (mutationLock.current) return

    mutationLock.current = true
    setUpdating(true)
    setState((current) => ({ ...current, error: '' }))

    try {
      await request()

      // Retrieve the updated cart from Django
      await fetchCart()

    } catch (err) {
      saveError(userId, err)
      throw err

    } finally {
      mutationLock.current = false
      setUpdating(false)
    }
  }

  // 2. Add product to cart
  const addToCart = async (productId, quantity = 1) => {
    return runCartMutation(() =>
      api.post('/api/cart/items/', {
        product_id: productId,
        quantity,
      })
    )
  }

  // 3. Update cart item quantity
  const updateCartItem = async (itemId, quantity) => {
    if (quantity < 1) return

    return runCartMutation(() =>
      api.patch(`/api/cart/items/${itemId}/`, {
        quantity,
      })
    )
  }

  // 4. Remove product from cart
  const removeFromCart = async (itemId) => {
    return runCartMutation(() =>
      api.delete(`/api/cart/items/${itemId}/`)
    )
  }

  // 5. Clear entire cart
  const clearCart = async () => {
    return runCartMutation(() =>
      api.delete('/api/cart/clear/')
    )
  }

  // Calculate total number of products
  const cartCount = cart.items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Share cart functionality with the application
  const value = {
    cart,
    loading,
    updating,
    error,
    cartCount,

    fetchCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
