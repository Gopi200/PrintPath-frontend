function init(): void {
    retrieveTotalPrice()
}

function retrieveTotalPrice(): void {
    const productTotal: HTMLParagraphElement = document.getElementById("product-total") as HTMLParagraphElement
    const shipping: HTMLParagraphElement = document.getElementById("shipping") as HTMLParagraphElement
    const total: HTMLParagraphElement = document.getElementById("total") as HTMLParagraphElement

    const totalProductValue: string | null = sessionStorage.getItem('totalProductValue')
    const shippingValue: string | null = sessionStorage.getItem('shippingValue')
    const totalValue: string | null = sessionStorage.getItem('totalValue')

    const parsedTotalProductValue = totalProductValue ? parseFloat(totalProductValue) : 0;
    const parsedShippingValue = shippingValue ? parseFloat(shippingValue) : 0;
    const parsedTotalValue = totalValue ? parseFloat(totalValue) : 0;

    if (totalProductValue !== null && shippingValue !== null && totalValue !== null) {
        productTotal.textContent = `Product total: €${parsedTotalProductValue.toFixed(2)}`;
        shipping.textContent = `Shipping: €${parsedShippingValue.toFixed(2)}`;
        total.textContent = `Total: €${parsedTotalValue.toFixed(2)}`;
    }
}

init()