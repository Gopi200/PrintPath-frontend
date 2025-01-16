/**
 * Initialize functions for shopping-cart.
 *  @author Denny Ye
 */
function init():void {
    void populateShoppingCart();
}


/**
 * Interface for product received from the database.
 * @author Denny Ye
 */
export interface Product {
    User_email:string;
    amount:number;
    ProjectTier_Project_User_email:string;
    ProjectTier_Project_createdAt:string;
    ProjectTier_createdAt:string;

    name:string;
    price:number;
    imagePath:string;
}

/**
 *  Adds your selected products to the shopping cart.
 *  @author Denny Ye
 */
async function populateShoppingCart(): Promise<void> {
    const User_email:string = 'denny.ye@hva.nl';
    const allShoppingCartProducts = await getProducts(User_email)
    const amountOfProducts:number = allShoppingCartProducts.length
    if (amountOfProducts > 0) {
        for (let index = 0; index < amountOfProducts; index++) {
            createProducts(allShoppingCartProducts[index]);
        }
    }
    else {
        console.log('no products found!')
    }
}

/**
 * Initialise elements which represents a specific product inside your shopping cart.
 * @author Denny Ye
 * @param products all the product data in a product
 */
function createProducts(products:Product):void {
    const product = document.createElement('section');
    product.classList.add('product');

    const image = document.createElement('img');
    image.src = products.imagePath;
    image.alt = 'Product image';
    image.className = 'product-image';

    const title = document.createElement('h2');
    title.className = `product-title`;
    title.textContent = products.name;

    
    const amountInputFIeld = document.createElement('input');
    amountInputFIeld.className = 'amount-input-field';
    amountInputFIeld.type = 'number';
    amountInputFIeld.min = '1';
    amountInputFIeld.max = '999';
    amountInputFIeld.defaultValue = products.amount.toString();
    
    const productPrice = products.price
    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = `Price: €${productPrice}`;
    
    const cancelButton = document.createElement('section');
    cancelButton.className = 'cancel-button';

    cancelButton.setAttribute('project-tier-created-at', products.ProjectTier_createdAt); //add attributes from the cancel button just pure for when deleting the product happens.
    cancelButton.setAttribute('project-tier-name', products.name);
    cancelButton.setAttribute('project-tier-project-created-at', products.ProjectTier_Project_createdAt);

    cancelButton.addEventListener('click', (event) => { void removeProduct(event); });
    structureProduct(product, image, title, price, cancelButton, amountInputFIeld, products);
}

/**
 * Retrieve the product from the backend.
 * @author Denny Ye
 * @param User_email The email of the logged in user.
 * @returns 
 */
async function getProducts(User_email:string): Promise<Product[]> {
    const response: Response = await fetch(`http://localhost:4001/shoppingcart/${User_email}`, { method: 'GET'})
    return await response.json() as Product[];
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
function structureProduct(product:HTMLElement, image:HTMLImageElement, title:HTMLParagraphElement, price:HTMLParagraphElement, cancelButton:HTMLElement, amountInputFIeld:HTMLInputElement, products:Product):void {
    product.appendChild(image);
    product.appendChild(title);
    product.appendChild(cancelButton);
    product.appendChild(price);
    price.appendChild(amountInputFIeld);
    showProduct(product);
    calculateTotalProductPrice(products)
}
/**
 * Visualise the product inside the shoppingcart
 * @author Denny Ye
 * @param product The product.
 */
function showProduct(product:HTMLElement):void {
    const productlist:HTMLElement = document.getElementById('productlist') as HTMLElement;
    productlist.appendChild(product);
}
/**
 * Calculate the total price of all the products.
 * @param products all the product data in a product
 */
function calculateTotalProductPrice(products: Product): void {
    let totalProductValue = 0;

        totalProductValue += products.price * products.amount

    const shippingValue = 5;
    const totalValue = totalProductValue + shippingValue

    const productTotal = document.getElementById("product-total");
    const shipping = document.getElementById("shipping");
    const total = document.getElementById("total");

    if (productTotal && shipping && total) {
        productTotal.textContent = `Product total: €${totalProductValue.toFixed(2)}`
        shipping.textContent = `Shipping: €${shippingValue.toFixed(2)}`
        total.textContent = `Total: €${totalValue.toFixed(2)}`
    }
}
/**
 * Delete the product from the shopping cart when the 'red cross' has been clicked
 * @param event The event when the element has been clicked.
 */
async function removeProduct(event: Event):Promise<void> {
    const cancelButton = event.target as HTMLElement
    const product = cancelButton.closest('.product')
    const User_email:string = 'denny.ye@hva.nl'
    const ProjectTier_createdAt: string | null = cancelButton.getAttribute('project-tier-created-at')
    const ProjectTier_Project_createdAt: string | null = cancelButton.getAttribute('project-tier-project-created-at')
    if (ProjectTier_createdAt !== null && typeof ProjectTier_createdAt === 'string' && typeof ProjectTier_Project_createdAt === 'string') {

        const projectTierDate:Date = new Date(ProjectTier_createdAt)
        const unixTImestamp_projectTier:number = Math.floor(projectTierDate.getTime() / 1000)

        const projectTierProjectDate:Date = new Date(ProjectTier_Project_createdAt)
        const unixTImestamp_projectTierProject:number = Math.floor(projectTierProjectDate.getTime() / 1000)

        if (product) {
            const confirmation = confirm(`You're about to delete the next product: "${cancelButton.getAttribute('project-tier-name')}". Are you sure you want to proceed?`)
            if (confirmation) {
                await deleteProducts(User_email, unixTImestamp_projectTier, unixTImestamp_projectTierProject);
                product.remove();
                console.log(`${cancelButton.getAttribute('project-tier-name')} has been deleted`);
            } else {
                console.log('product not deleted.')
            }
        } else {
            console.error(404, 'Product not found!');
        }
    } else {
        console.error(400, `one of the parameters are missing: User_email: ${User_email}, projectTier: ${ProjectTier_createdAt}, ProjectTierProject: ${ProjectTier_Project_createdAt}`);
    }

}
/**
 * Deletes the product from the database
 * @param User_email The email of the logged in user.
 * @param unixTImestamp The ProjectTier_createdAt of the product inside the user's shopping cart.
 */
async function deleteProducts(User_email:string, unixTImestamp_projectTier:number, unixTImestamp_projectTierProject:number): Promise<void> {
    await fetch(`http://localhost:4001/shoppingcart/${User_email}/${unixTImestamp_projectTier}/${unixTImestamp_projectTierProject}`, { method: 'DELETE'})
}

init();
 