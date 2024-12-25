/**
 * Initialize functions for shopping-cart.
 */

let totalProductValue:number = 0;

function init(): void {
    createShoppingCart();
}

function createShoppingCart(): void {

    for (let index: number = 0; index < 8; index++) {
        createProducts();
    }
}

function createProducts():void {
    const product = document.createElement('section');
    product.classList.add('product');

    const image = document.createElement('img');
    image.src = 'https://placehold.co/300x150?text=product';
    image.alt = 'Product image';
    image.className = 'product-image';

    
    const title = document.createElement('h2');
    title.className = 'product-title';
    title.textContent = 'product-title';

    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = '€1.15';

    const cancelButton = document.createElement('section');
    cancelButton.className = 'cancel-button';

    structureProduct(product, image, title, price, cancelButton);
}

function structureProduct(product: HTMLElement, image: HTMLImageElement, title: HTMLParagraphElement, price: HTMLParagraphElement, cancelButton: HTMLElement): void {
    product.appendChild(image);
    product.appendChild(title);
    product.appendChild(cancelButton);
    product.appendChild(price);
    showProduct(product);
    retrievePrice(price);
}

function showProduct(product: HTMLElement): void {
    const productlist: HTMLElement = document.getElementById('productlist') as HTMLElement;
    productlist.appendChild(product);
    
}   

function retrievePrice(price:HTMLElement):void {
    if (price.textContent != null) {
        const removeValuta:string[] = price.textContent.split('€');
        const value:number = +removeValuta[1];
        calculateTotalProductPrice(value);
    }
    else {
        calculateTotalProductPrice(0);
    }
}

function calculateTotalProductPrice(value:number) {
    totalProductValue += value;
    const shippingValue:number = 5;
    const roundedShippingValue:string | number = shippingValue.toFixed(2);
    const rounded:string | number = totalProductValue.toFixed(2);
    const totalValue:number | string = +roundedShippingValue + +rounded;

    const productTotal:HTMLElement = document.getElementById("product-total") as HTMLElement;
    const shipping:HTMLElement = document.getElementById("shipping") as HTMLElement;
    const total:HTMLElement = document.getElementById("total") as HTMLElement;

    productTotal.textContent = `Product total: €${rounded}`;
    shipping.textContent = `Shipping: €${roundedShippingValue}`;
    total.textContent = `Total: €${totalValue.toFixed(2)}`;


}
init();
 