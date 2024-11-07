//npx http-server
//http://localhost:8080
/**
 * Initialize function for the index.html page
 */
function init(): void {
    const btn: HTMLInputElement = document.getElementById("submitButton") as HTMLInputElement;
    btn.addEventListener('click', async () => { await handleSubmitButton(); });
}

/**
 * Call back function of the submit button
 */
async function handleSubmitButton(): Promise<void> {
    try {
        hideErrorMessages();
        checkInput();
        await login();
    } catch (error) {
        handleError(error as Error);
    }
}

/**
 * Function for hiding old error messages when the sumbit button is pressed
 */
function hideErrorMessages(): void {
    hideHTMLElement("usernameError");
    hideHTMLElement("passwordError");
}

/**
 * Helper function for hinding an HTML-element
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
function handleError(error: Error): void {
    if ("username" === error.message) {
        showErrorElement("usernameError", "usernameSection", "Vul in je user name.");
    }
    if ("password" === error.message) {
        showErrorElement("passwordError", "passwordSection", "Vul in je password in.");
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
 * Helper function for creating an error HTML-element
 * @param id The id of the error HTML-element
 * @param errorMessage The error message which will be displayed
 * @returns An HTML-element (<p></p>) for displaying the given error message
 */
function createErrorElement(id: string, errorMessage: string): HTMLElement {
    const usernameError: HTMLElement = document.createElement("p");
    usernameError.innerText = errorMessage;
    usernameError.setAttribute("id", id);
    return usernameError;
}

/**
 * Helper function for checking the input of an user of client side
 */
function checkInput(): void {
    checkInputUsername();
    checkInputPassword();
}

/**
 * Function for checking the input of the password by the user
 */
function checkInputPassword(): void {
    const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    if (password.value === "") {
        throw new Error("password");
    }
}

/**
 * Function for checking the input of the user name by the user
 */
function checkInputUsername(): void {
    const username: HTMLInputElement = document.getElementById("username") as HTMLInputElement;
    if (username.value === "") {
        throw new Error("username");
    }
}

/**
 * The function for login in the user. This is an async function!
 */
async function login(): Promise<void> {
    const username: HTMLInputElement = document.getElementById("username") as HTMLInputElement;
    const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const loginData: LoginData = new LoginData(username.value, password.value);
    const result: ResponseLoginData = await createPost(loginData);

    console.log(`${result.username} ${result.password}`);
}

/**
 * Data class for the login data and making the login call to the back end
 */
class LoginData {

    /**
     * Constructor for making an object of the LoginData class
     */
    public constructor(private username: string, private password: string) {

    }

    /**
     * User name getter
     * @returns The value of username
     */
    public getUsername(): string {
        return this.username;
    }

    /**
     * User name setter
     */
    public set setUsername(value: string) {
        this.username = value;
    }
}

/**
 * Interface for parsing the response from the back end
 */
interface ResponseLoginData {
    username: string;
    password: string;
}

/**
 * The function for posting the user data to the back end. This is an async function!
 */
async function createPost(data: LoginData): Promise<ResponseLoginData> {
    console.log(JSON.stringify(data)); // TODO Remove line.
    const response = await fetch('http://localhost:4001/login', {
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
    console.log(responseData.username);
    return responseData;
}

//Function call
init();