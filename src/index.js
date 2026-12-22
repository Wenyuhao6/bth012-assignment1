import { askQuestion, noMoreQuestions } from './askQuestion.js'
import { createProducts, formatProductList } from './products.js'
import {
  addToCart,
  calculateTotal,
  checkout,
  formatCart,
  parsePositiveInteger
} from './shoppingCart.js'

function printReceipt (receipt) {
  console.log('\n=== Checkout Complete ===')
  for (const item of receipt.items) {
    console.log(`  - ${item.name} x${item.quantity}: $${item.totalPrice.toFixed(2)}`)
  }
  console.log(`Total Paid: $${receipt.total.toFixed(2)}`)
  console.log('Thank you for shopping with us!\n')
}

async function run () {
  const products = createProducts()
  const cart = []

  console.log('=== Welcome to the Command Line Shopping Cart ===')

  try {
    let running = true

    while (running) {
      console.log(`\n${formatProductList(products)}`)
      console.log('\nCommands: enter a product ID to add, "cart", "checkout", or "quit"')

      const choice = (await askQuestion('Your choice: ')).trim().toLowerCase()

      if (choice === 'quit' || choice === 'exit') {
        console.log('Goodbye!')
        running = false
        continue
      }

      if (choice === 'cart') {
        console.log(`\n${formatCart(cart, products)}`)
        continue
      }

      if (choice === 'checkout') {
        try {
          const receipt = checkout(cart, products)
          printReceipt(receipt)
          running = false
        } catch (error) {
          console.log(`\nError: ${error.message}`)
        }
        continue
      }

      const productId = parsePositiveInteger(choice)
      if (productId === null) {
        console.log('\nInvalid input. Please enter a valid product ID, "cart", "checkout", or "quit".')
        continue
      }

      const quantityInput = await askQuestion('Enter quantity: ')

      try {
        addToCart(cart, products, productId, quantityInput)
        console.log(`\nAdded to cart! Current cart total: $${calculateTotal(cart).toFixed(2)}`)
      } catch (error) {
        console.log(`\nError: ${error.message}`)
      }
    }
  } finally {
    noMoreQuestions()
  }
}

run()
