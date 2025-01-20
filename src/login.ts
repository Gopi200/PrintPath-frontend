/**
 * Adds event listeners to all form elements to make the form easier to use and use our code instead of standard browser form send.
 * @author Dewin van Zaanen
 */
function init(): void {
    const userInput: HTMLInputElement = document.getElementById("user") as HTMLInputElement;
    const passwordInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const submitButton: HTMLInputElement = document.getElementById("submit-button") as HTMLInputElement;

    userInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => {
            await handleInput(key);
        })().catch(() => { });
    });
    passwordInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => {
            await handleInput(key);
        })().catch(() => { });
    });

    submitButton.addEventListener("click", () => {
        (async (): Promise<void> => {
            await handleSubmit();
        })().catch(() => { });
    });
}

/**
 * Checks if an the enter key has been pressed and calls login() if it has been pressed.
 * @param key The key that was pressed defined from an event.
 * @author Dewin van Zaanen
 */
async function handleInput(key: KeyboardEvent): Promise<void> {
    if (key.key == "Enter") {
        await handleSubmit();
    }
}

/**
 * Removes all error messages displayed and checks for new errors in the form, if there are no errors then it attempts a login.
 * @author Dewin van Zaanen
 */
async function handleSubmit(): Promise<void> {
    removeErrorMessages();
    const noErrors: boolean = checkInput();
    if (noErrors) {
        await login();
    }
}

/**
 * Removes all possible error messages from the DOM.
 * @author Dewin van Zaanen
 */
function removeErrorMessages(): void {
    removeHtmlElement("user-error");
    removeHtmlElement("password-error");
    removeHtmlElement("request-error");
}

/**
 * Removes the HTML element of the given id.
 * @param id The id of the HTML-element.
 * @author Dewin van Zaanen
 */
function removeHtmlElement(id: string): void {
    const errorElement: HTMLElement | null = document.getElementById(id);
    if (errorElement !== null) {
        errorElement.remove();
    }
}

/**
 * Checks the input in the form for unwanted input.
 * @returns Returns true if there are no errors, otherwise returns false.
 * @author Dewin van Zaanen
 */
function checkInput(): boolean {
    let noErrors: boolean = true;

    try {
        checkInputUser();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "user-error");
    }
    try {
        checkInputPassword();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "password-error");
    }

    return noErrors;
}

/**
 * Displays the given error.
 * @param error The error which was thrown.
 * @param errorElementId The id of the error element.
 * @author Dewin van Zaanen
 */
function handleError(error: Error, errorElementId: string): void {
    if (errorElementId === "user-error") {
        showErrorElement(errorElementId, "user-section", error.message);
    }
    if (errorElementId === "password-error") {
        showErrorElement(errorElementId, "password-section", error.message);
    }
    if (errorElementId === "request-error" && error.message == "401") {
        if (isUserEmail()) {
            showErrorElement(errorElementId, "request-section", "Incorrect email or password.");
        } else {
            showErrorElement(errorElementId, "request-section", "Incorrect username or password.");
        }
    }
    if (errorElementId === "request-error" && error.message != "401") {
        showErrorElement(errorElementId, "request-section", "There was an unexpected error, please try again later.");
    }
}

/**
 * Function for displaying an error message via the error css class
 * 
 * @param id The id of the HTML-element for displaying an error.
 * @param idParent The id of the parent HTML-element of the HTML-element for displaying an error.
 * @param message The error message which must be displayed.
 * @author Martijn Thorig
 */
function showErrorElement(id: string, idParent: string, message: string): void {
    let errorElement: HTMLElement | null = document.getElementById(id);
    if (errorElement === null) {
        errorElement = createErrorElement(id, message);
        addElementToParent(errorElement, idParent);
    }
}

/**
 * Helper function for creating an error HTML-element.
 * @param id The id of the error HTML-element.
 * @param errorMessage The error message which will be displayed.
 * @returns An HTML-element (<p></p>) for displaying the given error message.
 * @author Martijn Thorig
 */
function createErrorElement(id: string, errorMessage: string): HTMLElement {
    const userError: HTMLElement = document.createElement("p");
    userError.innerText = errorMessage;
    userError.setAttribute("id", id);
    return userError;
}

/**
 * Helper function for setting the parent child relation between two HTML-elements.
 * 
 * @param element The child HTML-element.
 * @param idParent The id of the parent HTML-element.
 * @author Martijn Thorig
 */
function addElementToParent(element: HTMLElement, idParent: string): void {
    const parent: HTMLElement = document.getElementById(idParent) as HTMLElement;
    parent.appendChild(element);
}

/**
 * Checks if the user field contains an email.
 * @returns True if the user field contains an email, false if the user field doesn't contain an email.
 * @author Dewin van Zaanen
 */
function isUserEmail(): boolean {
    const user: HTMLInputElement = document.getElementById("user") as HTMLInputElement;
    if (user != null && user.value != null) {
        return (user.value.includes("@") && user.value.includes("."));
    }
    return false;
}

/**
 * Checks if the input of the user input element would cause errors on the backend.
 * @author Dewin van Zaanen
 */
function checkInputUser(): void {
    const user: HTMLInputElement = document.getElementById("user") as HTMLInputElement;
    if (user.value === "") {
        throw new Error("Please enter your username or email.");
    } else if (user.value.match(/\W/g) && !isUserEmail()) {
        throw new Error("Username should not contain special characters.");
    } else if (user.value.length > 30 && !isUserEmail()) {
        throw new Error("Username cannot be longer than 30 characters.");
    } else if (user.value.length > 254 && isUserEmail()) {
        throw new Error("Email cannot be longer than 254 characters.");
    }
}

/**
 * Checks if the input of the user input element would cause errors on the backend.
 * @author Dewin van Zaanen
 */
function checkInputPassword(): void {
    const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    if (password.value === "") {
        throw new Error("Please enter your password.");
    } else if (password.value.length > 200) {
        throw new Error("Password cannot be longer than 200 characters");
    }
}

/**
 * Prepares the login request to be sent to the backend and handles response if it's succesful.
 * @author Dewin van Zaanen
 */
async function login(): Promise<void> {
    const user: HTMLInputElement = document.getElementById("user") as HTMLInputElement;
    const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    // TODO: Split into functions.
    let loginData: LoginData;
    if (isUserEmail()) {
        loginData = new LoginData(undefined, user.value, password.value);
    } else {
        loginData = new LoginData(user.value, undefined, password.value);
    }

    try {
        const responseLoginData: ResponseLoginData = await createPost(loginData);

        setLocalStorage(loginData, responseLoginData);

        // If the request doesn't return an error code and thus error then the login is succesful, so we can redirect.
        window.location.replace("/html/");
    } catch (error) {
        handleError(error as Error, "request-error");
    }
}

/**
 * Sets the username, email and authToken in localStorage.
 * @param loginData The data that was sent to the backend.
 * @param responseLoginData The data that was gotten from the backend.
 * @author Dewin van Zaanen
 */
function setLocalStorage(loginData: LoginData, responseLoginData: ResponseLoginData): void {
    localStorage.setItem("authToken", responseLoginData.authToken);

    if (responseLoginData.username == undefined) {
        localStorage.setItem("username", loginData.getUsername()!);
    } else {
        localStorage.setItem("username", responseLoginData.username);
    }

    if (responseLoginData.email == undefined) {
        localStorage.setItem("email", loginData.getEmail()!);
    } else {
        localStorage.setItem("email", responseLoginData.email);
    }
}

/**
 * Data class that will be sent to the backend.
 * @author Dewin van Zaanen
 */
class LoginData {
    public constructor(private username?: string, private email?: string, private password?: string) { }

    public getUsername(): string | undefined {
        return this.username;
    }

    public getEmail(): string | undefined {
        return this.email;
    }
}

/**
 * Interface for parsing the response from the back end.
 * @author Dewin van Zaanen
 */
interface ResponseLoginData {
    authToken: string;
    email: string;
    username: string;
}

/**
 * Sends a request to the backend to log in with the data inputted in the form.
 * @param data The data to send to the backend.
 * @returns Returns the data gotten from the backend if succesful.
 * @author Martijn Thorig
 */
async function createPost(data: LoginData): Promise<ResponseLoginData> {
    const response = await fetch('http://localhost:4001/user/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error(response.status.toString());
    }

    const responseData: ResponseLoginData = await response.json() as ResponseLoginData;
    return responseData;
}

init();