/**
 * Initialize functions for shopping-cart.
 */

function init():void {
    void createShoppingCart();
}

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

async function createShoppingCart(): Promise<void> {
    const User_email:string = 'denny.ye@hva.nl';
    const allShoppingCartProducts = await getProducts(User_email)
    const amountOfProducts:number = allShoppingCartProducts.length
    if (amountOfProducts > 0) {
        for (let index = 0; index < amountOfProducts; index++) {
            createProducts(allShoppingCartProducts, index);
        }
    }
    else {
        console.log('no products found!')
    }
}

function createProducts(Products:Product[], index:number):void {
    const product = document.createElement('section');
    product.classList.add('product');

    const image = document.createElement('img');
    image.src = Products[index].imagePath;
    image.alt = 'Product image';
    image.className = 'product-image';

    const title = document.createElement('h2');
    title.className = `product-title`;
    title.textContent = Products[index].name;

    
    const amountInputFIeld = document.createElement('input');
    amountInputFIeld.className = 'amount-input-field';
    amountInputFIeld.type = 'number';
    amountInputFIeld.min = '1';
    amountInputFIeld.max = '999';
    amountInputFIeld.defaultValue = Products[index].amount.toString();
    
    const productPrice = Products[index].price
    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = `Price: €${productPrice}`;
    
    const cancelButton = document.createElement('section');
    cancelButton.className = 'cancel-button';
    cancelButton.setAttribute('project-tier-created-at', Products[index].ProjectTier_createdAt);
    cancelButton.setAttribute('project-tier-name', Products[index].name);
    cancelButton.addEventListener('click', (event) => { void removeProduct(event); });
    structureProduct(product, image, title, price, cancelButton, amountInputFIeld, Products);
}

async function getProducts(User_email:string): Promise<Product[]> {
    const response: Response = await fetch(`http://localhost:4001/shoppingcart/${User_email}`, { method: 'GET'})
    return await response.json() as Product[];
}

function structureProduct(product:HTMLElement, image:HTMLImageElement, title:HTMLParagraphElement, price:HTMLParagraphElement, cancelButton:HTMLElement, amountInputFIeld:HTMLInputElement, Products:Product[]):void {
    product.appendChild(image);
    product.appendChild(title);
    product.appendChild(cancelButton);
    product.appendChild(price);
    price.appendChild(amountInputFIeld);
    showProduct(product);
    calculateTotalProductPrice(Products)
}

function showProduct(product:HTMLElement):void {
    const productlist:HTMLElement = document.getElementById('productlist') as HTMLElement;
    productlist.appendChild(product);
}

function calculateTotalProductPrice(Products: Product[]): void {
    let totalProductValue = 0;

    Products.forEach(product => {
        totalProductValue += product.price * product.amount
    });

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

async function removeProduct(event: Event):Promise<void> {
    const cancelButton = event.target as HTMLElement
    const product = cancelButton.closest('.product')
    const User_email:string = 'denny.ye@hva.nl'
    const ProjectTier_createdAt: string | null = cancelButton.getAttribute('project-tier-created-at')
    if (ProjectTier_createdAt !== null && typeof ProjectTier_createdAt === 'string') {
        const date:Date = new Date(ProjectTier_createdAt);

        const unixTImestamp:string = Math.floor(date.getTime() / 1000).toString()
        if (product) {
            const confirmation = confirm(`You're about to delete the next product: "${cancelButton.getAttribute('project-tier-name')}". Are you sure you want to proceed?`)
            if (confirmation) {
                await deleteProducts(User_email, unixTImestamp);
                product.remove();
                console.log(`${cancelButton.getAttribute('project-tier-name')} has been deleted`);
            } else {
                console.log('product not deleted.')
            }
        } else {
            console.error(404, 'Product not found!');
        }
    } else {
        console.error(400, 'Invalid or missing attribute: project-tier-created-at');
    }

}

async function deleteProducts(User_email:string, unixTImestamp:string): Promise<void> {
    await fetch(`http://localhost:4001/shoppingcart/${User_email}/${unixTImestamp}`, { method: 'DELETE'})
}

init();
 