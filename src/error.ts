//npx http-server
//http://localhost:8080
/**
 * Initialize function for the index.html page
 */

document.addEventListener("DOMContentLoaded", () => {
    // get error page elements to set variables
    let errorCodeElement = document.getElementById("error-code");
    let errorMessageElement = document.getElementById("error-message");

    // get the error code and message from the URL and set the elements
    let searchParams = new URLSearchParams(window.location.search);
    let errorCode = searchParams.get("code");
    if (errorCodeElement) {
        errorCodeElement.textContent = errorCode;
    }

    let errorMessage = searchParams.get("message");
    if (errorMessageElement) {
        errorMessageElement.textContent = errorMessage;
    }
});

function RedirectError(code: string, message: string): void {
    if (code && message) {
        window.location.href = `error.html?&code=${code}&message=${message}`;
    }
    else {
        console.log("Error code and message are required to redirect to the error page.");
    }
}

export { RedirectError };