/**
 * Initialize function for the index.html page
 */
function init(): void {
    const btn: HTMLInputElement = document.getElementById("submit-button") as HTMLInputElement;

    btn.addEventListener('click', () => {
        (async (): Promise<void> => {
            await handleSubmitButton();
        })().catch(() => { });
    });
}

/**
 * Call back function of the submit button
 */
async function handleSubmitButton(): Promise<void> {
    hideErrorMessages();
    checkInput();
    await login();
}

/**
 * Function for hiding old error messages when the sumbit button is pressed
 */
function hideErrorMessages(): void {
    hideHTMLElement("user-error");
    hideHTMLElement("password-error");
}

/**
 * Helper function for hiding an HTML-element
 * 
 * @param id The id of the HTML-element
 */
function hideHTMLElement(id: string): void {
    const errorElement: HTMLElement | null = document.getElementById(id);
    if (errorElement !== null) {
        errorElement.setAttribute("class", "hidden");
    }
}

/**
 * Function handling of an error if one was thrown
 * 
 * @param error The error which was thrown
 */
function handleError(error: Error, elementId: string): void {
    console.log("Error: ");
    console.log(error);
    if (elementId === "user") {
        showErrorElement("user-error", "user-section", error.message);
    }
    if (elementId === "password") {
        showErrorElement("password-error", "password-section", error.message);
    }
}

/**
 * Function for displaying an error message via the error css class
 * 
 * @param id The id of the HTML-element for displaying an error
 * @param idParent The id of the parent HTML-element of the HTML-element for displaying an error
 * @param message The error message which must be displayed
 */
function showErrorElement(id: string, idParent: string, message: string): void {
    let errorElement: HTMLElement | null = document.getElementById(id);
    if (errorElement === null) {
        errorElement = createErrorElement(id, message);
        addElementToParent(errorElement, idParent);
    }
    errorElement.setAttribute("class", "error");
}

/**
 * Helper function for creating an error HTML-element
 * @param id The id of the error HTML-element
 * @param errorMessage The error message which will be displayed
 * @returns An HTML-element (<p></p>) for displaying the given error message
 */
function createErrorElement(id: string, errorMessage: string): HTMLElement {
    const userError: HTMLElement = document.createElement("p");
    userError.innerText = errorMessage;
    userError.setAttribute("id", id);
    return userError;
}


/**
 * Helper function for setting the parent child relation between two HTML-elements
 * 
 * @param element The child HTML-element
 * @param idParent The id of the parent HTML-element
 */
function addElementToParent(element: HTMLElement, idParent: string): void {
    const parent: HTMLElement = document.getElementById(idParent) as HTMLElement;
    parent.appendChild(element);
}

/**
 * Helper function for checking the input of an user of client side
 */
function checkInput(): void {
    try {
        checkInputUser();
    } catch (error) {
        handleError(error as Error, "user");
    }
    try {
        checkInputPassword();
    } catch (error) {
        handleError(error as Error, "password");
    }
}

// TODO: Don't allow special characters.

/**
 * Function for checking the input of the user name by the user
 */
function checkInputUser(): void {
    const user: HTMLInputElement = document.getElementById("user") as HTMLInputElement;
    if (user.value === "") {
        throw new Error("Please enter your username or email.");
    } else if (user.value.length > 30 && !user.value.includes("@")) {
        throw new Error("Username cannot be longer than 30 characters.");
    } else if (user.value.length > 254 && user.value.includes("@")) {
        throw new Error("Email cannot be longer than 254 characters.");
    }
}

/**
 * Function for checking the input of the password by the user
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
 * The function for login in the user. This is an async function!
 */
async function login(): Promise<void> {
    const user: HTMLInputElement = document.getElementById("user") as HTMLInputElement;
    const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    // TODO: Split into functions.
    let loginData: LoginData;
    if (user.value.includes("@") && user.value.includes(".")) {
        loginData = new LoginData(undefined, user.value, password.value);
    } else {
        loginData = new LoginData(user.value, undefined, password.value);
    }
    const result: ResponseLoginData = await createPost(loginData);

    console.log(result.authToken);
    localStorage.setItem("authToken", result.authToken);
    if (result.username == undefined) {
        localStorage.setItem("username", user.value);
    } else {
        localStorage.setItem("username", result.username);
    }

    if (result.email == undefined) {
        localStorage.setItem("email", user.value);
    } else {
        localStorage.setItem("email", result.email);
    }

    // TODO: Make redirect function.
    // TODO: Base off of result.
    if (localStorage.getItem("username") != undefined) {
        window.location.replace("/html/");
    }
}

/**
 * Data class for the login data and making the login call to the back end
 */
class LoginData {

    /**
     * Constructor for making an object of the LoginData class
     */
    public constructor(private username?: string, private email?: string, private password?: string) { }
}

// TODO: Add docs. email and username are supplementary for the localStorage.
/**
 * Interface for parsing the response from the back end
 */
interface ResponseLoginData {
    authToken: string;
    email: string;
    username: string;
}

/**
 * The function for posting the user data to the back end. This is an async function!
 */
async function createPost(data: LoginData): Promise<ResponseLoginData> {
    console.log(JSON.stringify(data)); // TODO Remove line.
    const response = await fetch('http://localhost:4001/user/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error(`Error creating post: ${response.statusText}`);
    }

    const responseData: ResponseLoginData = await response.json() as ResponseLoginData;
    console.log(JSON.stringify(responseData));
    return responseData;
}

//Function call
init();