import { findProductById } from './products.js'

/**
 * Round monetary values to two decimal places to avoid floating-point
 * artifacts such as 0.1 + 0.2 === 0.30000000000000004.
 */
export function roundPrice (amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100
}

/**
 * Assumption: product IDs and quantities must be strictly positive integers.
 * Rejects decimals, zero, negative numbers, empty strings, and partial numbers
 * like "2abc".
 */
export function parsePositiveInteger (input) {
  if (typeof input === 'number') {
    return Number.isSafeInteger(input) && input > 0 ? input : null
  }

  if (typeof input !== 'string') {
    return null
  }

  const trimmed = input.trim()
  if (!/^\d+$/.test(trimmed)) {
    return null
  }

  const value = Number(trimmed)
  return Number.isSafeInteger(value) && value > 0 ? value : null
}

/**
 * Add a product to the shopping cart.
 *
 * Assumptions:
 * - Adding a product that is already in the cart merges the quantity and
 *   recalculates totalPrice rather than creating duplicate entries.
 * - Stock checks account for both the quantity already in the cart and the
 *   newly requested quantity.
 * - Invalid input or insufficient stock throws an Error without modifying cart.
 */
export function addToCart (cart, products, productId, quantity) {
  if (!Array.isArray(cart)) {
    throw new TypeError('Cart must be an array.')
  }
  if (!Array.isArray(products)) {
    throw new TypeError('Products must be an array.')
  }

  const parsedProductId = parsePositiveInteger(productId)
  if (parsedProductId === null) {
    throw new Error('Product ID must be a positive integer.')
  }

  const parsedQuantity = parsePositiveInteger(quantity)
  if (parsedQuantity === null) {
    throw new Error('Quantity must be a positive integer.')
  }

  const product = findProductById(products, parsedProductId)
  if (!product) {
    throw new Error(`Product with ID ${parsedProductId} does not exist.`)
  }

  if (product.quantityAvailable <= 0) {
    throw new Error(`"${product.name}" is currently out of stock.`)
  }

  const existingItem = cart.find((item) => item.productId === parsedProductId)
  const existingQuantity = existingItem ? existingItem.quantity : 0
  const newQuantity = existingQuantity + parsedQuantity

  if (newQuantity > product.quantityAvailable) {
    throw new Error(
      `Cannot add ${parsedQuantity} of "${product.name}". Only ${product.quantityAvailable} available (${existingQuantity} already in cart).`
    )
  }

  const updatedTotalPrice = roundPrice(product.price * newQuantity)

  if (existingItem) {
    existingItem.quantity = newQuantity
    existingItem.totalPrice = updatedTotalPrice
  } else {
    cart.push({
      productId: parsedProductId,
      quantity: parsedQuantity,
      totalPrice: updatedTotalPrice
    })
  }

  return cart
}

export function calculateTotal (cart) {
  if (!Array.isArray(cart)) {
    throw new TypeError('Cart must be an array.')
  }

  const sum = cart.reduce((acc, item) => acc + item.totalPrice, 0)
  return roundPrice(sum)
}

export function formatCart (cart, products) {
  if (cart.length === 0) {
    return 'Your shopping cart is empty.'
  }

  const lines = ['Your Shopping Cart:']

  for (const item of cart) {
    const product = findProductById(products, item.productId)
    const name = product ? product.name : `Product #${item.productId}`
    lines.push(
      `  - ${name} x${item.quantity}: $${item.totalPrice.toFixed(2)}`
    )
  }

  lines.push(`Total: $${calculateTotal(cart).toFixed(2)}`)
  return lines.join('\n')
}

/**
 * Complete checkout for all items in the cart.
 *
 * Assumptions:
 * - Checking out an empty cart throws an Error.
 * - All items are validated before any product stock is mutated so a failed
 *   checkout leaves inventory unchanged (all-or-nothing).
 * - After a successful checkout, the cart is emptied and a receipt snapshot
 *   is returned.
 */
export function checkout (cart, products) {
  if (!Array.isArray(cart)) {
    throw new TypeError('Cart must be an array.')
  }
  if (!Array.isArray(products)) {
    throw new TypeError('Products must be an array.')
  }
  if (cart.length === 0) {
    throw new Error('Cannot check out with an empty cart.')
  }

  const receiptItems = []

  // Validate every item before decreasing any stock
  for (const item of cart) {
    const product = findProductById(products, item.productId)
    if (!product) {
      throw new Error(`Product with ID ${item.productId} no longer exists.`)
    }
    if (item.quantity > product.quantityAvailable) {
      throw new Error(
        `Insufficient stock for "${product.name}". Requested ${item.quantity}, available ${product.quantityAvailable}.`
      )
    }

    receiptItems.push({
      productId: item.productId,
      name: product.name,
      quantity: item.quantity,
      totalPrice: roundPrice(item.totalPrice)
    })
  }

  // Apply stock decreases only after validation succeeds
  for (const item of cart) {
    const product = findProductById(products, item.productId)
    product.quantityAvailable -= item.quantity
  }

  const total = calculateTotal(cart)
  cart.length = 0

  return {
    items: receiptItems,
    total
  }
}
