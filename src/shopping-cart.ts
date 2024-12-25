/**
 * Initialize functions for shopping-cart.
 */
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
    calculateTotalPrice(price);
}

function showProduct(product: HTMLElement): void {
    const productlist: HTMLElement = document.getElementById('productlist') as HTMLElement;
    productlist.appendChild(product);
    
}   

function calculateTotalPrice(price:HTMLElement):void {
    if (price.textContent != null) {
        const removeValuta:string[] = price.textContent.split('€');
        const value:number = +removeValuta[1];
        console.log(value);
    }

}
init();
 