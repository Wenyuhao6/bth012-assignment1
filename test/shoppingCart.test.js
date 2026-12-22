import { createProducts, findProductById } from '../src/products.js'
import {
  addToCart,
  calculateTotal,
  checkout,
  formatCart,
  parsePositiveInteger,
  roundPrice
} from '../src/shoppingCart.js'

describe('parsePositiveInteger', () => {
  it('parses valid positive integers from numbers and strings with whitespace', () => {
    expect(parsePositiveInteger(1)).toBe(1)
    expect(parsePositiveInteger(42)).toBe(42)
    expect(parsePositiveInteger('3')).toBe(3)
    expect(parsePositiveInteger('  15  ')).toBe(15)
  })

  it('returns null for zero, negative numbers, and decimals', () => {
    expect(parsePositiveInteger(0)).toBeNull()
    expect(parsePositiveInteger(-5)).toBeNull()
    expect(parsePositiveInteger(1.5)).toBeNull()
    expect(parsePositiveInteger('0')).toBeNull()
    expect(parsePositiveInteger('-2')).toBeNull()
    expect(parsePositiveInteger('2.5')).toBeNull()
  })

  it('returns null for empty, non-numeric, or partially numeric strings', () => {
    expect(parsePositiveInteger('')).toBeNull()
    expect(parsePositiveInteger('   ')).toBeNull()
    expect(parsePositiveInteger('abc')).toBeNull()
    expect(parsePositiveInteger('2abc')).toBeNull()
  })

  it('returns null for NaN, Infinity, and non-string/non-number values', () => {
    expect(parsePositiveInteger(Number.NaN)).toBeNull()
    expect(parsePositiveInteger(Number.POSITIVE_INFINITY)).toBeNull()
    expect(parsePositiveInteger(null)).toBeNull()
    expect(parsePositiveInteger(undefined)).toBeNull()
    expect(parsePositiveInteger({})).toBeNull()
  })
})

describe('roundPrice', () => {
  it('rounds floating-point totals to two decimal places', () => {
    expect(roundPrice(0.1 + 0.2)).toBe(0.3)
    expect(roundPrice(19.99 * 3)).toBe(59.97)
    expect(roundPrice(1.005)).toBe(1.01)
  })
})

describe('addToCart', () => {
  let products
  let cart

  beforeEach(() => {
    products = createProducts()
    cart = []
  })

  it('adds a valid product to an empty cart with productId, quantity, and totalPrice', () => {
    addToCart(cart, products, 1, 2)

    expect(cart).toHaveLength(1)
    expect(cart[0]).toEqual({
      productId: 1,
      quantity: 2,
      totalPrice: 19.98
    })
  })

  it('adds multiple different products as separate cart items', () => {
    addToCart(cart, products, 1, 1)
    addToCart(cart, products, 2, 3)

    expect(cart).toHaveLength(2)
    expect(cart[0]).toEqual({ productId: 1, quantity: 1, totalPrice: 9.99 })
    expect(cart[1]).toEqual({ productId: 2, quantity: 3, totalPrice: 7.5 })
  })

  it('merges quantity and recalculates totalPrice when adding a product already in the cart', () => {
    addToCart(cart, products, 1, 2)
    addToCart(cart, products, '1', '3')

    expect(cart).toHaveLength(1)
    expect(cart[0]).toEqual({
      productId: 1,
      quantity: 5,
      totalPrice: 49.95
    })
  })

  it('allows adding the exact remaining available quantity', () => {
    addToCart(cart, products, 3, 5)

    expect(cart[0]).toEqual({
      productId: 3,
      quantity: 5,
      totalPrice: 63.75
    })
  })

  it('throws an error when the product does not exist', () => {
    expect(() => addToCart(cart, products, 999, 1)).toThrow(
      'Product with ID 999 does not exist.'
    )
    expect(cart).toHaveLength(0)
  })

  it('throws an error when requested quantity exceeds available stock', () => {
    expect(() => addToCart(cart, products, 3, 6)).toThrow(/Only 5 available/)
    expect(cart).toHaveLength(0)
  })

  it('throws an error when combined cart quantity exceeds available stock without modifying the cart', () => {
    addToCart(cart, products, 3, 4)

    expect(() => addToCart(cart, products, 3, 2)).toThrow(
      /Only 5 available \(4 already in cart\)/
    )
    expect(cart).toEqual([{ productId: 3, quantity: 4, totalPrice: 51 }])
  })

  it('throws an error when adding an out-of-stock product', () => {
    expect(() => addToCart(cart, products, 5, 1)).toThrow(/out of stock/i)
    expect(cart).toHaveLength(0)
  })

  it('throws an error when quantity is zero, negative, non-integer, or non-numeric', () => {
    expect(() => addToCart(cart, products, 1, 0)).toThrow(/positive integer/i)
    expect(() => addToCart(cart, products, 1, -2)).toThrow(/positive integer/i)
    expect(() => addToCart(cart, products, 1, 1.5)).toThrow(/positive integer/i)
    expect(() => addToCart(cart, products, 1, 'two')).toThrow(/positive integer/i)
    expect(cart).toHaveLength(0)
  })

  it('throws a TypeError when cart or products is not an array', () => {
    expect(() => addToCart(null, products, 1, 1)).toThrow(TypeError)
    expect(() => addToCart(cart, null, 1, 1)).toThrow(TypeError)
  })
})

describe('calculateTotal', () => {
  it('returns 0 for an empty cart', () => {
    expect(calculateTotal([])).toBe(0)
  })

  it('sums the totalPrice of multiple items in the cart', () => {
    const cart = [
      { productId: 1, quantity: 2, totalPrice: 19.98 },
      { productId: 2, quantity: 3, totalPrice: 7.5 }
    ]

    expect(calculateTotal(cart)).toBe(27.48)
  })

  it('handles floating-point prices without precision errors', () => {
    const cart = [
      { productId: 1, quantity: 1, totalPrice: 0.1 },
      { productId: 2, quantity: 1, totalPrice: 0.2 }
    ]

    expect(calculateTotal(cart)).toBe(0.3)
  })

  it('throws a TypeError when cart is not an array', () => {
    expect(() => calculateTotal('invalid')).toThrow(TypeError)
  })
})

describe('formatCart', () => {
  it('returns an empty-cart message when the cart has no items', () => {
    const products = createProducts()

    expect(formatCart([], products)).toBe('Your shopping cart is empty.')
  })

  it('formats item names, quantities, line totals, and overall total', () => {
    const products = createProducts()
    const cart = []
    addToCart(cart, products, 1, 2)
    addToCart(cart, products, 2, 1)

    const output = formatCart(cart, products)

    expect(output).toContain('Your Shopping Cart:')
    expect(output).toContain('Notebook x2: $19.98')
    expect(output).toContain('Ballpoint Pen x1: $2.50')
    expect(output).toContain('Total: $22.48')
  })
})

describe('checkout', () => {
  let products
  let cart

  beforeEach(() => {
    products = createProducts()
    cart = []
  })

  it('throws an error when attempting to check out with an empty cart', () => {
    expect(() => checkout(cart, products)).toThrow(
      'Cannot check out with an empty cart.'
    )
  })

  it('calculates total price, decreases product stock, returns receipt, and clears the cart', () => {
    addToCart(cart, products, 1, 3)

    const receipt = checkout(cart, products)

    expect(receipt).toEqual({
      items: [
        {
          productId: 1,
          name: 'Notebook',
          quantity: 3,
          totalPrice: 29.97
        }
      ],
      total: 29.97
    })
    expect(findProductById(products, 1).quantityAvailable).toBe(7)
    expect(cart).toHaveLength(0)
  })

  it('decreases stock accurately across multiple products in one checkout', () => {
    addToCart(cart, products, 1, 2)
    addToCart(cart, products, 3, 1)
    addToCart(cart, products, 4, 4)

    const receipt = checkout(cart, products)

    expect(receipt.total).toBe(92.33)
    expect(findProductById(products, 1).quantityAvailable).toBe(8)
    expect(findProductById(products, 3).quantityAvailable).toBe(4)
    expect(findProductById(products, 4).quantityAvailable).toBe(4)
    expect(cart).toHaveLength(0)
  })

  it('sets product stock to 0 when buying the entire remaining stock', () => {
    addToCart(cart, products, 3, 5)

    checkout(cart, products)

    expect(findProductById(products, 3).quantityAvailable).toBe(0)
  })

  it('throws an error without changing any stock if a cart item no longer exists', () => {
    addToCart(cart, products, 1, 2)
    cart.push({ productId: 999, quantity: 1, totalPrice: 5 })

    expect(() => checkout(cart, products)).toThrow(/no longer exists/i)
    expect(findProductById(products, 1).quantityAvailable).toBe(10)
    expect(cart).toHaveLength(2)
  })

  it('throws an error without changing any stock if a cart item exceeds current stock', () => {
    addToCart(cart, products, 1, 2)
    addToCart(cart, products, 3, 4)
    findProductById(products, 3).quantityAvailable = 2

    expect(() => checkout(cart, products)).toThrow(/Insufficient stock/)
    expect(findProductById(products, 1).quantityAvailable).toBe(10)
    expect(findProductById(products, 3).quantityAvailable).toBe(2)
  })

  it('prevents checking out the same cart twice', () => {
    addToCart(cart, products, 2, 5)
    checkout(cart, products)

    expect(() => checkout(cart, products)).toThrow(
      'Cannot check out with an empty cart.'
    )
    expect(findProductById(products, 2).quantityAvailable).toBe(20)
  })
})
