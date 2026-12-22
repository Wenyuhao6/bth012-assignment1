export function createProducts () {
  return [
    {
      id: 1,
      name: 'Notebook',
      description: 'A5 lined hardcover notebook (200 pages)',
      price: 9.99,
      quantityAvailable: 10
    },
    {
      id: 2,
      name: 'Ballpoint Pen',
      description: 'Smooth black ink gel pen',
      price: 2.5,
      quantityAvailable: 25
    },
    {
      id: 3,
      name: 'Coffee Mug',
      description: 'Ceramic 350ml mug',
      price: 12.75,
      quantityAvailable: 5
    },
    {
      id: 4,
      name: 'USB-C Cable',
      description: '1.5m braided fast-charging cable',
      price: 14.9,
      quantityAvailable: 8
    },
    {
      id: 5,
      name: 'Desk Lamp',
      description: 'Compact LED reading lamp',
      price: 29.99,
      quantityAvailable: 0
    }
  ]
}

export function findProductById (products, productId) {
  return products.find((product) => product.id === productId)
}

export function formatProductList (products) {
  const lines = ['Available Products:']

  for (const product of products) {
    const stockText = product.quantityAvailable > 0
      ? `${product.quantityAvailable} in stock`
      : 'Out of stock'

    lines.push(
      `  [${product.id}] ${product.name} - $${product.price.toFixed(2)} (${stockText})`
    )
    lines.push(`      ${product.description}`)
  }

  return lines.join('\n')
}
