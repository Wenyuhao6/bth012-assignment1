import {
  createProducts,
  findProductById,
  formatProductList
} from '../src/products.js'

describe('Product catalog (products.js)', () => {
  it('returns a fresh array of products with all required properties', () => {
    const products = createProducts()

    expect(Array.isArray(products)).toBe(true)
    expect(products.length).toBeGreaterThan(0)

    for (const product of products) {
      expect(product).toHaveProperty('id')
      expect(product).toHaveProperty('name')
      expect(product).toHaveProperty('description')
      expect(product).toHaveProperty('price')
      expect(product).toHaveProperty('quantityAvailable')
    }
  })

  it('returns independent product arrays on each call', () => {
    const first = createProducts()
    const second = createProducts()

    first[0].quantityAvailable = 0

    expect(second[0].quantityAvailable).toBeGreaterThan(0)
  })

  it('finds an existing product by its numeric id', () => {
    const products = createProducts()
    const product = findProductById(products, 2)

    expect(product).toBeDefined()
    expect(product.id).toBe(2)
    expect(product.name).toBe('Ballpoint Pen')
  })

  it('returns undefined when searching for a non-existent product id', () => {
    const products = createProducts()

    expect(findProductById(products, 999)).toBeUndefined()
  })

  it('formats all products including out-of-stock status', () => {
    const products = createProducts()
    const output = formatProductList(products)

    expect(output).toContain('Available Products:')
    expect(output).toContain('[1] Notebook - $9.99 (10 in stock)')
    expect(output).toContain('[5] Desk Lamp - $29.99 (Out of stock)')
  })
})
