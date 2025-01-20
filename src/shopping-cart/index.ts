/**
 * Initialize functions for shopping-cart.
 *  @author Denny Ye
 */
function init(): void {
    localStorage.setItem('email', 'denny.ye@hva.nl')
    void populateShoppingCart()
}
/**
 * Interface for product received from the database.
 * @author Denny Ye
 */
export interface Product {
    User_email: string
    amount: number
    ProjectTier_Project_User_email: string
    ProjectTier_Project_createdAt: string
    ProjectTier_createdAt: string

    name: string
    price: number
    imagePath: string
}
/**
 *  Adds your selected products to the shopping cart.
 *  @author Denny Ye
 */
async function populateShoppingCart(): Promise<void> {
    const User_email: string = localStorage.getItem('email') as string
    const allShoppingCartProducts: Product[] = await getProducts(User_email)
    const amountOfProducts: number = allShoppingCartProducts.length
    if (amountOfProducts > 0) {
        for (let index = 0; index < amountOfProducts; index++) {
            createProducts(allShoppingCartProducts[index])
        }
    }
    else {
        console.log('no products found!')
        disableCheckoutButton()
    }
    calculateTotalProductPrice(allShoppingCartProducts)
}
/**
 * Initialise elements which represents a specific product inside your shopping cart.
 * @author Denny Ye
 * @param products all the product data in a product
 */
function createProducts(products: Product): void {
    const product: HTMLElement = document.createElement('section')
    product.classList.add('product')
    product.setAttribute('project-tier-created-at', products.ProjectTier_createdAt)
    product.setAttribute('project-tier-name', products.name)
    product.setAttribute('project-tier-project-created-at', products.ProjectTier_Project_createdAt)

    const image: HTMLImageElement = document.createElement('img')
    image.src = products.imagePath
    image.alt = 'Product image'
    image.className = 'product-image'

    const title: HTMLHeadElement = document.createElement('h2')
    title.className = `product-title`
    title.textContent = products.name


    const amountInputField: HTMLInputElement = document.createElement('input')
    amountInputField.className = 'amount-input-field'
    amountInputField.type = 'number'
    amountInputField.min = '1'
    amountInputField.max = '999'
    amountInputField.value = products.amount.toString()

    const errorMessage: HTMLParagraphElement = document.createElement('p')
    errorMessage.className = 'error-message'
    errorMessage.textContent = 'error message: '
    errorMessage.hidden = true

    amountInputField.addEventListener('change', (event) => {
        valueValidation(amountInputField, errorMessage, event)
    })

    const productPrice: number = products.price
    const price: HTMLParagraphElement = document.createElement('p')
    price.className = 'product-price'
    price.textContent = `Price: €${productPrice}`

    const cancelButton: HTMLElement = document.createElement('section')
    cancelButton.className = 'cancel-button'

    cancelButton.addEventListener('click', (event) => {
        getProductAttributes(event)
    })

    structureProduct(product, image, title, price, cancelButton, amountInputField, products, errorMessage)
}
/**
 * Does a check if the value in the amountInputField is valid.
 * @author Denny Ye
 * @param amountInputField The input field where the product amount can be modified
 * @param errorMessage Shows error message when value is not valid.
 * @param event The event triggered by a user interaction.
 */
function valueValidation(amountInputField: HTMLInputElement, errorMessage: HTMLParagraphElement, event: Event): void {
    if (amountInputField.value === "") { //if you try to include a different character other than the number, it will always be empty.
        errorMessage.textContent = `invalid value`
        errorMessage.hidden = false
    } else if (+amountInputField.value < 1) {
        errorMessage.textContent = `value can't be lower than 1`
        errorMessage.hidden = false
    } else if (+amountInputField.value > 999) {
        errorMessage.textContent = `value can't be higher than 999`
        errorMessage.hidden = false
    } else if (+amountInputField.value % 1) {
        errorMessage.textContent = `value can't be a decimal`
        errorMessage.hidden = false
    }
    else {
        errorMessage.hidden = true
        void getProductAttributes(event)
    }
}
/**
 * Retrieve the product from the backend.
 * @author Denny Ye
 * @param User_email The email of the logged in user.
 * @returns 
 */
async function getProducts(User_email: string): Promise<Product[]> {
    const response: Response = await fetch(`http://localhost:4001/shoppingcart/${User_email}`, { method: 'GET' })
    return await response.json() as Product[]
}
/**
 * Structures the product HTMLELement
 * @author Denny Ye
 * @param product the parent element containing all the previous elements.
 * @param image The image of the product.
 * @param title The title of the product.
 * @param price The price of the product.
 * @param cancelButton The button to delete a product from your shopping cart
 * @param amountInputFIeld The inputfield where you can adjust your amount for a specific product.
 * @param products all the product data in a product
 */
function structureProduct(product: HTMLElement, image: HTMLImageElement, title: HTMLHeadElement, price: HTMLParagraphElement, cancelButton: HTMLElement, amountInputFIeld: HTMLInputElement, products: Product, errorMessage: HTMLParagraphElement): void {
    product.appendChild(image)
    product.appendChild(title)
    product.appendChild(cancelButton)
    product.appendChild(price)
    price.appendChild(amountInputFIeld)
    price.appendChild(errorMessage)
    showProduct(product)
}
/**
 * Visualise the product inside the shoppingcart
 * @author Denny Ye
 * @param product The product.
 */
function showProduct(product: HTMLElement): void {
    const productlist: HTMLElement = document.getElementById('productlist') as HTMLElement
    productlist.appendChild(product)
}
/**
 * Calculate the total price of all the products.
 * @param products an array of products.
 */
function calculateTotalProductPrice(products: Product[]): void {
    let totalProductValue = 0
    let shippingValue: number = 5
    for (let i = 0; i < products.length; i++) {
        totalProductValue = totalProductValue + products[i].price * products[i].amount
    }

    if (products.length === 0) {
        shippingValue = 0
    }

    const totalValue: number = totalProductValue + shippingValue
    const productTotal: HTMLParagraphElement = document.getElementById("product-total") as HTMLParagraphElement
    const shipping: HTMLParagraphElement = document.getElementById("shipping") as HTMLParagraphElement
    const total: HTMLParagraphElement = document.getElementById("total") as HTMLParagraphElement

    productTotal.textContent = `Product total: €${totalProductValue.toFixed(2)}`
    shipping.textContent = `Shipping: €${shippingValue.toFixed(2)}`
    total.textContent = `Total: €${totalValue.toFixed(2)}`
    storePaymentValues(totalProductValue, shippingValue, totalValue)
}
/**
 * Storing the values to retrieve them again on the payment page
 * @param totalProductValue The total value. shipping costs excluded.
 * @param shippingValue The shipping costs.
 * @param totalValue The total value.
 */
function storePaymentValues(totalProductValue:number, shippingValue:number, totalValue:number):void {
    sessionStorage.setItem('totalProductValue', totalProductValue.toString())
    sessionStorage.setItem('shippingValue', shippingValue.toString())
    sessionStorage.setItem('totalValue', totalValue.toString())
}
/**
 * Retrieves the product attributes based on the selected product.
 * @author Denny Ye
 * @param event The event triggered by a user interaction.
 */
function getProductAttributes(event: Event): void {
    const eventTarget: HTMLElement = event.target as HTMLElement
    const product: Element = eventTarget.closest('.product') as Element
    if (product !== null) {
        const User_email: string = localStorage.getItem('email') as string
        const ProjectTierName: string = product.getAttribute('project-tier-name') as string
        const ProjectTier_createdAt: string = product.getAttribute('project-tier-created-at') as string
        const ProjectTier_Project_createdAt: string = product.getAttribute('project-tier-project-created-at') as string

        if (typeof ProjectTierName === 'string' && typeof ProjectTier_createdAt === 'string' && typeof ProjectTier_Project_createdAt === 'string') {

            const projectTierDate: Date = new Date(ProjectTier_createdAt)
            const unixTImestamp_projectTier: number = Math.floor(projectTierDate.getTime() / 1000)

            const projectTierProjectDate: Date = new Date(ProjectTier_Project_createdAt)
            const unixTImestamp_projectTierProject: number = Math.floor(projectTierProjectDate.getTime() / 1000)

            if (eventTarget.className === 'cancel-button') {
                void removeProduct(product, ProjectTierName, User_email, unixTImestamp_projectTier, unixTImestamp_projectTierProject)
            }
            else if (eventTarget.className === 'amount-input-field') {
                const amount: number = +(event.target as HTMLInputElement).value
                if (amount >= 0) {
                    void updateProductAmount(User_email, unixTImestamp_projectTier, unixTImestamp_projectTierProject, amount)
                }
                else {
                    console.error(`value can't be lower than 0`)
                }
            }
            else {
                console.error(`failed to detect event target: ${eventTarget.className}`)

            }
        }
    }

}
/**
 * Removes the product from the list.
 * @author Denny Ye
 * @param product The product.
 * @param ProjectTierName The name of the project tier.
 * @param User_email The email of the logged in user.
 * @param unixTImestamp_projectTier The time when the ProjectTier has been created, but in unix timestamp.
 * @param unixTImestamp_projectTierProject The time when the Project of the ProjectTIer has been created, but in unix timestamp.
 */
async function removeProduct(product: Element, ProjectTierName: string, User_email: string, unixTImestamp_projectTier: number, unixTImestamp_projectTierProject: number): Promise<void> {
    const confirmation: boolean = confirm(`You're about to delete the next product: "${ProjectTierName}". Are you sure you want to proceed?`)
    if (confirmation) {
        await deleteProducts(User_email, unixTImestamp_projectTier, unixTImestamp_projectTierProject)
        product.remove()
        console.log(`${ProjectTierName} has been deleted`)
        void checkProducts()
    } else {
        console.log('product not deleted.')
    }
}
/**
 * Deletes the product from the database.
 * @author Denny Ye
 * @param User_email The email of the logged in user.
 * @param unixTImestamp_projectTier The time when the ProjectTier has been created, but in unix timestamp.
 * @param unixTImestamp_projectTierProject The time when the Project of the ProjectTIer has been created, but in unix timestamp.
 */
async function deleteProducts(User_email: string, unixTImestamp_projectTier: number, unixTImestamp_projectTierProject: number): Promise<void> {
    await fetch(`http://localhost:4001/shoppingcart/${User_email}/${unixTImestamp_projectTier}/${unixTImestamp_projectTierProject}`, { method: 'DELETE' })

}
/**
 * Updates specifically the product amount of the selected product.
 * @author Denny Ye
 * @param User_email The email of the user which the shoppingcart belongs to.
 * @param unixTImestamp_projectTier The time when the ProjectTier has been created, but in unix timestamp.
 * @param unixTImestamp_projectTierProject The time when the Project of the ProjectTIer has been created, but in unix timestamp.
 * @param amount The new product amount.
 */
async function updateProductAmount(User_email: string, unixTImestamp_projectTier: number, unixTImestamp_projectTierProject: number, amount: number): Promise<void> {
    const response: Response = await fetch(`http://localhost:4001/shoppingcart/${User_email}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: amount, project_tier_created_at: unixTImestamp_projectTier, ProjectTier_Project_createdAt: unixTImestamp_projectTierProject }) })
    if (!response.ok) {
        throw new Error(response.statusText)
    }
    void checkProducts()
}
/**
 * Disables checkout button when there are no products in the shoppingcart.
 * @author Denny Ye
 */
function disableCheckoutButton(): void {
    const checkOutButton: HTMLButtonElement = document.getElementById('checkout-button') as HTMLButtonElement
    checkOutButton.disabled = true
    checkOutButton.style.backgroundColor = 'rgb(102, 102, 102)'
    checkOutButton.style.pointerEvents = 'none'
}
/**
 * Does a check each time when a product has been modified, so when there are no products left in the shoppingcart, the checkout button will be disabled.
 * @author Denny Ye
 */
async function checkProducts(): Promise<void> {
    const User_email: string = localStorage.getItem('email') as string
    const allShoppingCartProducts: Product[] = await getProducts(User_email)
    if (allShoppingCartProducts.length === 0) {
        disableCheckoutButton()
    }
    calculateTotalProductPrice(allShoppingCartProducts)
}
init()