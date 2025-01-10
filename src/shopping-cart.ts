/**
 * Initialize functions for shopping-cart.
 */

let totalProductValue = 0;
function init():void {
    createShoppingCart();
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

function createShoppingCart():void {
    const productAmount:number = 8;
    for (let index = 0; index < productAmount; index++) {
        createProducts(index);
    }
}

function createProducts(index:number):void {
    const product = document.createElement('section');
    product.classList.add('product');

    const image = document.createElement('img');
    image.src = `https://placehold.co/300x150?text=product${[index]}`;
    image.alt = 'Product image';
    image.className = 'product-image';

    const title = document.createElement('h2');
    title.className = `product-title`;
    title.textContent = `product-title${index}`;

    
    const amountInputFIeld = document.createElement('input');
    amountInputFIeld.className = 'amount-input-field';
    amountInputFIeld.type = 'number';
    amountInputFIeld.min = '1';
    amountInputFIeld.max = '999';
    amountInputFIeld.defaultValue = '2';
    
    const amount:number = +amountInputFIeld.value;
    const productPrice = 1.15;
    let total = productPrice * amount;
    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = `Price: €${total.toFixed(2)}`;
    
    const cancelButton = document.createElement('section');
    cancelButton.className = 'cancel-button';
    cancelButton.addEventListener('click', (event) => { removeProduct(event); });
    structureProduct(product, image, title, price, cancelButton, amountInputFIeld);
}

async function getProducts(User_email:string): Promise<Product[]> {
    const response: Response = await fetch(`http://localhost:4001/shoppingcart/${User_email}`, { method: 'GET'})
    return await response.json() as Product[];
}

function structureProduct(product:HTMLElement, image:HTMLImageElement, title:HTMLParagraphElement, price:HTMLParagraphElement, cancelButton:HTMLElement, amountInputFIeld:HTMLInputElement):void {
    product.appendChild(image);
    product.appendChild(title);
    product.appendChild(cancelButton);
    product.appendChild(price);
    price.appendChild(amountInputFIeld);
    showProduct(product);
    retrievePrice(price, amountInputFIeld);
}

function showProduct(product:HTMLElement):void {
    const productlist:HTMLElement = document.getElementById('productlist') as HTMLElement;
    productlist.appendChild(product);
}

function retrievePrice(price:HTMLParagraphElement, amountInputFIeld:HTMLInputElement):void {
    if (price.textContent != null) {
        const removeValuta = price.textContent.split('€');
        console.log(amountInputFIeld.value);
        const value:number = +removeValuta[1];
        const amount = +amountInputFIeld.value;

            calculateTotalProductPrice(value, amount);
    }
    else {
        calculateTotalProductPrice(0, 0);
    }
}

function calculateTotalProductPrice(value:number, amount:number):void {
    totalProductValue += value * amount;
    const shippingValue = 5;
    const roundedShippingValue = shippingValue.toFixed(2);
    const rounded = totalProductValue.toFixed(2);
    const totalValue = +roundedShippingValue + +rounded;
    const productTotal = document.getElementById("product-total");
    const shipping = document.getElementById("shipping");
    const total = document.getElementById("total");

    if (productTotal != null && shipping != null && total != null) {
        productTotal.textContent = `Product total: €${rounded}`;
        shipping.textContent = `Shipping: €${roundedShippingValue}`;
        total.textContent = `Total: €${totalValue.toFixed(2)}`;
    }
}

function removeProduct(event: Event):void {
    const cancelButton = event.target as HTMLElement;
    const product = cancelButton.closest('.product');

    if (product) {
        product.remove();
    }
}
init();
 