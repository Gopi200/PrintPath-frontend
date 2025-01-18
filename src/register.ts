/**
 * TODO LIST:
 * Do not allow any spaces or other special characters.
 * Only allow one of the countries in the list be selected.
 */


/**
 * Initialize function for the index.html page
 */
function init(): void {
    // TODO: Figure out a better way to do async function calls inside init.
    // We can't make init async as our module doesn't allow await keywords in top-level.

    disallowSpecialCharacters();

    (async (): Promise<void> => { await addListOfCountries(); })().catch(handleError);

    // TODO Can be another function.
    // TODO Fix the form submitting on register but not login.
    const button: HTMLInputElement = document.getElementById("submit-button") as HTMLInputElement;

    button.addEventListener('click', () => {
        (async (): Promise<void> => {
            await handleSubmitButton();
        })().catch(handleError);
    });
}

interface ResponseCountryData {
    countryName: string;
}

async function addListOfCountries(): Promise<void> {
    const listOfCountries: ResponseCountryData[] = await getListOfCountries();
    const dataList: HTMLDataListElement = document.getElementById("countries") as HTMLDataListElement;

    listOfCountries.forEach((country: ResponseCountryData) => {
        const option: HTMLOptionElement = document.createElement("option");
        console.log(country);
        option.value = country.countryName;

        dataList.appendChild(option);
    });
}

async function getListOfCountries(): Promise<ResponseCountryData[]> {
    const response = await fetch('http://localhost:4001/countries', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(`Error getting resource: ${response.statusText}`);
    }

    // response.json() returns a type of any, but generally returns as a stringified JSON. JSON.parse() doesn't know this so 'as string' is needed.
    // If we don't parse response.json() as a JSON object, then ResponseCountryData[]'s elements will be characters, as response.json is a stringified JSON.
    const responseData: ResponseCountryData[] = JSON.parse((await response.json()) as string) as ResponseCountryData[];
    return responseData;
}

/**
 * Interface for parsing the response from the back end
 */
interface ResponseRegisterData {
    username: string;
    authtoken: string;
}

/**
 * 
 */
function disallowSpecialCharacters(): void {
    const registration: HTMLElement = document.getElementById("registration") as HTMLElement;

    // TODO See if this or putting an id on the form and getting that is faster.
    // Points towards the form element.
    const form: HTMLFormElement = registration.children.item(2) as HTMLFormElement;
    console.log(form.name);

    form.childNodes.forEach((element) => {
        // TODO Find a better way to differentiate the inputs from the rest.
        if (element.nodeName == "INPUT") {
            // TODO Make it so that special characters aren't allowed.
            console.log(`I am ${(element as HTMLInputElement).name}`);
        }
    });

    // 2 (DNW) Doesn't work as .elements is a type that doesn't support a lot of features.
    // const formElements: Array<HTMLInputElement> = (registration.children.item(2) as HTMLFormElement).elements;

    // 3 (DNW) Another possible solution, but would require more HTML.
    // Possible TODO Should confirm to the same names as table attributes.
    // const formElements: Array<HTMLInputElement> = [
    //     document.getElementById("username") as HTMLInputElement,
    //     document.getElementById("email") as HTMLInputElement,
    //     document.getElementById("password") as HTMLInputElement,
    //     document.getElementById("confirm_password") as HTMLInputElement,
    //     document.getElementById("first_name") as HTMLInputElement,
    //     document.getElementById("last_name") as HTMLInputElement,
    //     document.getElementById("country") as HTMLInputElement,
    //     document.getElementById("street") as HTMLInputElement,
    //     document.getElementById("house_number") as HTMLInputElement,
    //     document.getElementById("city") as HTMLInputElement,
    //     document.getElementById("postal_code") as HTMLInputElement
    // ]

    // 4 (DNW) Apparently any and all types of Array<HTMLInputElement> doesn't support features, which creates an error in our code.
    // We'll have to forEach through all the elements as given by solution 1.
    // const formElements: Array<HTMLInputElement> = document.getElementsByTagName("input");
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
function checkInput(): void { // TODO Add one for every input.
    checkInputUsername();
    checkInputPassword();
}

/**
 * Function for checking the input of the password by the user
 */
function checkInputPassword(): void {
    // TODO Add checks for both password input field.
    // This might also be optimizable as we're using getElementById twice for the same input (in getFormInput too).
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
    // const username: HTMLInputElement = document.getElementById("username") as HTMLInputElement;
    // const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;

    const registerData: RegisterData = getFormInput();

    const result: ResponseRegisterData = await createPost(registerData);

    console.log(`${result.username} ${result.authtoken}`);
    console.log(result.authToken);
    localStorage.setItem("username", registerData.getUsername());
    localStorage.setItem("email", registerData.getEmail());
    localStorage.setItem("authToken", result.authToken);

    // TODO: Make redirect function.
    if (localStorage.getItem("user") != undefined) {
        window.location.replace("/html/");
    }
}

function getFormInput(): RegisterData {
    const username: string = (document.getElementById("username") as HTMLInputElement).value;
    const password: string = (document.getElementById("password") as HTMLInputElement).value;
    const email: string = (document.getElementById("email") as HTMLInputElement).value;
    const firstName: string = (document.getElementById("first-name") as HTMLInputElement).value;
    const lastName: string = (document.getElementById("last-name") as HTMLInputElement).value;
    const country: string = (document.getElementById("country") as HTMLInputElement).value;
    const street: string = (document.getElementById("street") as HTMLInputElement).value;
    const houseNumber: string = (document.getElementById("house-number") as HTMLInputElement).value;
    const city: string = (document.getElementById("city") as HTMLInputElement).value;
    const postalCode: string = (document.getElementById("postal-code") as HTMLInputElement).value;

    return new RegisterData(username, password, email, firstName, lastName, houseNumber, postalCode, country, street, city);
}

/**
 * Data class for the login data and making the login call to the back end
 */
class RegisterData {

    /**
     * Constructor for making an object of the RegisterData class
     */
    public constructor(
        private username: string,
        private password: string,
        private email: string,
        private firstName: string,
        private lastName: string,
        private shippingHouseNumber: string,
        private shippingPostalCode: string,
        private country: string,
        private street: string,
        private city: string
    ) { }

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

    public getEmail(): string {
        return this.email;
    }
}

/**
 * Interface for parsing the response from the back end
 */
interface ResponseRegisterData {
    authToken: string;
}

/**
 * The function for posting the user data to the back end. This is an async function!
 */
async function createPost(data: RegisterData): Promise<ResponseRegisterData> {
    console.log(JSON.stringify(data)); // TODO Remove line.
    const response = await fetch('http://localhost:4001/user/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error(`Error creating post: ${response.statusText}`);
    }

    // TODO: If this gets a 400 it's probably of the user already existing.

    const responseData: ResponseRegisterData = await response.json() as ResponseRegisterData;
    console.log(JSON.stringify(responseData));
    console.log(responseData.username);
    return responseData;
}

//Function call
init();