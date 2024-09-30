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
    hideHTMLElement("userNameError");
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
    if ("userName" === error.message) {
        showErrorElement("userNameError", "userNameSection", "Vul in je user name.");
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
    const userNameError: HTMLElement = document.createElement("p");
    userNameError.innerText = errorMessage;
    userNameError.setAttribute("id", id);
    return userNameError;
}

/**
 * Helper function for checking the input of an user of client side
 */
function checkInput(): void {
    checkInputUserName();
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
function checkInputUserName(): void {
    const userName: HTMLInputElement = document.getElementById("userName") as HTMLInputElement;
    if (userName.value === "") {
        throw new Error("userName");
    }
}

/**
 * The function for login in the user. This is an async function!
 */
async function login(): Promise<void> {
    const userName: HTMLInputElement = document.getElementById("userName") as HTMLInputElement;
    const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const loginData: LoginData = new LoginData(userName.value, password.value);
    const result: ResponseLoginData = await createPost(loginData);

    console.log(`${result._userName} ${result.password}`);
}

/**
 * Data class for the login data and making the login call to the back end
 */
class LoginData {

    /**
     * Constructor for making an object of the LoginData class
     */
    public constructor(private _userName: string, private password: string) {

    }

    /**
     * User name getter
     * @returns The value of userName
     */
    public getUserName(): string {
        return this._userName;
    }

    /**
     * User name setter
     */
    public set userName(value: string) {
        this._userName = value;
    }
}

/**
 * Interface for parsing the response from the back end
 */
interface ResponseLoginData {
    _userName: string;
    password: string;
}

/**
 * The function for posting the user data to the back end. This is an async function!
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
        throw new Error(`Error creating post: ${response.statusText}`);
    }

    const responseData: ResponseLoginData = await response.json() as ResponseLoginData;
    console.log(responseData._userName);
    return responseData;
}

//Function call
init();