/**
 * Initialize function for the index.html page
 */
function init(): void {
    // TODO: Add errorElementId.
    (async (): Promise<void> => { await addListOfCountries(); })().catch((error) => { handleError(error as Error, ""); });
    setEventListeners();
}

/**
 * Adds event listeners to all form elements to make the form easier to use and use our code instead of standard browser form send.
 * @author Dewin van Zaanen
 */
function setEventListeners(): void {
    const userInput: HTMLInputElement = document.getElementById("username") as HTMLInputElement;
    const passwordInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const passwordConfirmationInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const firstNameInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const lastNameInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const cityInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const streetInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const houseNumberInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const postalCodeInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const submitButton: HTMLInputElement = document.getElementById("submit-button") as HTMLInputElement;

    userInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });
    passwordInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });
    passwordConfirmationInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });
    firstNameInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });
    lastNameInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });
    cityInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });
    streetInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });
    houseNumberInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });
    postalCodeInput.addEventListener("keypress", (key) => {
        (async (): Promise<void> => { await handleInput(key); })().catch(() => { });
    });

    submitButton.addEventListener("click", () => {
        (async (): Promise<void> => { await handleSubmit(); })().catch(() => { });
    });

}

/**
 * Interface for parsing the response from the back end.
 * @author Dewin van Zaanen
 */
interface ResponseCountryData {
    countryName: string;
}

/**
 * Adds the supported list of countries from the backend to the select element.
 * @author Dewin van Zaanen
 */
async function addListOfCountries(): Promise<void> {
    try {
        const listOfCountries: ResponseCountryData[] = await getListOfCountries();
        const countrySelect: HTMLSelectElement = document.getElementById("country") as HTMLSelectElement;

        listOfCountries.forEach((country: ResponseCountryData) => {
            const option: HTMLOptionElement = document.createElement("option");
            option.value = country.countryName;
            option.innerText = country.countryName;

            countrySelect.appendChild(option);
        });
    } catch (error) {
        handleError(error as Error, "country-error");
    }
}

/**
 * Gets a list of supported countries from the backend.
 * @returns Returns a list of supported countries from the backend.
 * @author Dewin van Zaanen
 */
async function getListOfCountries(): Promise<ResponseCountryData[]> {
    const response = await fetch('http://localhost:4001/countries', {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        throw new Error(response.status.toString());
    }

    // response.json() returns a type of any, but generally returns as a stringified JSON. JSON.parse() doesn't know this so 'as string' is needed.
    // If we don't parse response.json() as a JSON object, then ResponseCountryData[]'s elements will be characters, as TypeScript isn't good at casting interface arrays.
    const responseData: ResponseCountryData[] = JSON.parse((await response.json()) as string) as ResponseCountryData[];
    return responseData;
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
        await register();
    }
}

/**
 * Removes all possible error messages from the DOM.
 * @author Dewin van Zaanen
 */
function removeErrorMessages(): void {
    removeHtmlElement("username-error");
    removeHtmlElement("email-error");
    removeHtmlElement("password-error");
    removeHtmlElement("password-confirmation-error");
    removeHtmlElement("first-name-error");
    removeHtmlElement("last-name-error");
    removeHtmlElement("country-error");
    removeHtmlElement("city-error");
    removeHtmlElement("street-error");
    removeHtmlElement("house-number-error");
    removeHtmlElement("postal-code-error");
    removeHtmlElement("checkbox-error")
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
        checkInputUsername();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "username-error");
    }
    try {
        checkInputEmail();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "email-error");
    }
    try {
        checkInputPassword();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "password-error");
    }
    try {
        checkInputPasswordConfirmation();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "password-confirmation-error");
    }
    try {
        checkInputFirstName();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "first-name-error");
    }
    try {
        checkInputLastName();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "last-name-error");
    }
    try {
        checkInputCountry();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "country-error");
    }
    try {
        checkInputCity();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "city-error");
    }
    try {
        checkInputStreet();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "street-error");
    }
    try {
        checkInputHouseNumber();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "house-number-error");
    }
    try {
        checkInputPostalCode();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "postal-code-error");
    }
    try {
        checkInputCheckbox();
    } catch (error) {
        noErrors = false;
        handleError(error as Error, "checkbox-error");
    }

    return noErrors;
}

/**
 * Function for checking the input of the user name by the user
 */
function checkInputUsername(): void {
    const username: HTMLInputElement = document.getElementById("username") as HTMLInputElement;
    if (username.value === "") {
        throw new Error("Please enter a username.");
    } else if (username.value.length > 30) {
        throw new Error("Username cannot be longer than 30 characters.");
    } else if (username.value.match(/\W/g)) {
        throw new Error("Username should not contain special characters.");
    }
}

/**
 * Checks if the input of the user input element would cause errors on the backend.
 * @author Dewin van Zaanen
 */
function checkInputEmail(): void {
    const email: HTMLInputElement = document.getElementById("email") as HTMLInputElement;
    if (email.value === "") {
        throw new Error("Please enter your email.");
    } else if (email.value.length > 254) {
        throw new Error("Email cannot be longer than 254 characters.");
    } else if (!email.value.includes("@") || !email.value.includes(".")) {
        throw new Error("Input does not qualify as an email.");
    }
}

/**
 * Function for checking the input of the password by the user
 */
function checkInputPassword(): void {
    const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    if (password.value === "") {
        throw new Error("Please enter a password.");
    } else if (password.value.length > 128) {
        throw new Error("Password cannot be longer than 128 characters");
    } else if (password.value.length < 8) {
        throw new Error("Password must be 8 characters long or more.")
    }
}

function checkInputPasswordConfirmation(): void {
    const password: HTMLInputElement = document.getElementById("password") as HTMLInputElement;
    const passwordConfirmation: HTMLInputElement = document.getElementById("password-confirmation") as HTMLInputElement;
    if (passwordConfirmation.value === "") {
        throw new Error("Please enter your password.");
    } else if (passwordConfirmation.value.length > 128) {
        throw new Error("Password cannot be longer than 128 characters");
    } else if (passwordConfirmation.value != password.value) {
        throw new Error("Password must be the same as password above.");
    }
}

function checkInputFirstName(): void {
    const firstName: HTMLInputElement = document.getElementById("first-name") as HTMLInputElement;
    if (firstName.value === "") {
        throw new Error("Please enter your first name.");
    } else if (firstName.value.length > 50) {
        throw new Error("First name cannot be longer than 50 characters.");
    }
}

function checkInputLastName(): void {
    const lastName: HTMLInputElement = document.getElementById("last-name") as HTMLInputElement;
    if (lastName.value === "") {
        throw new Error("Please enter your last name.");
    } else if (lastName.value.length > 50) {
        throw new Error("Last name cannot be longer than 50 characters.");
    }
}

function checkInputCountry(): void {
    const country: HTMLInputElement = document.getElementById("country") as HTMLInputElement;
    if (country.value === "") {
        throw new Error("Please enter your country.");
    }
}

function checkInputCity(): void {
    const city: HTMLInputElement = document.getElementById("city") as HTMLInputElement;
    if (city.value === "") {
        throw new Error("Please enter your city.");
    } else if (city.value.length > 168) {
        throw new Error("City cannot be longer than 168 characters.");
    }
}

function checkInputStreet(): void {
    const street: HTMLInputElement = document.getElementById("street") as HTMLInputElement;
    if (street.value === "") {
        throw new Error("Please enter your street.");
    } else if (street.value.length > 60) {
        throw new Error("Street cannot be longer than 60 characters.");
    }
}

function checkInputHouseNumber(): void {
    const houseNumber: HTMLInputElement = document.getElementById("house-number") as HTMLInputElement;
    if (houseNumber.value === "") {
        throw new Error("Please enter your house number.");
    } else if (houseNumber.value.length > 20) {
        throw new Error("House number cannot be longer than 20 characters.");
    }
}

function checkInputPostalCode(): void {
    const postalCode: HTMLInputElement = document.getElementById("postal-code") as HTMLInputElement;
    if (postalCode.value === "") {
        throw new Error("Please enter your postal code.");
    } else if (postalCode.value.length > 10) {
        throw new Error("Postal code cannot be longer than 10 characters.");
    }
}

function checkInputCheckbox(): void {
    const checkbox: HTMLInputElement = document.getElementById("checkbox") as HTMLInputElement;
    if (!checkbox.checked) {
        throw new Error("Please agree to the terms and conditions.");
    }
}

/**
 * Displays the given error.
 * @param error The error which was thrown.
 * @param errorElementId The id of the error element.
 * @author Dewin van Zaanen
 */
function handleError(error: Error, errorElementId: string): void {
    if (errorElementId === "username-error") {
        showErrorElement(errorElementId, "username-section", error.message);
    }
    if (errorElementId === "email-error") {
        showErrorElement(errorElementId, "email-section", error.message);
    }
    if (errorElementId === "password-error") {
        showErrorElement(errorElementId, "password-section", error.message);
    }
    if (errorElementId === "password-confirmation-error") {
        showErrorElement(errorElementId, "password-confirmation-section", error.message);
    }
    if (errorElementId === "first-name-error") {
        showErrorElement(errorElementId, "first-name-section", error.message);
    }
    if (errorElementId === "last-name-error") {
        showErrorElement(errorElementId, "last-name-section", error.message);
    }
    if (errorElementId === "country-error") {
        console.log(error.message)
        if (error.message == "NetworkError when attempting to fetch resource.") {
            showErrorElement(errorElementId, "country-section", "Something went wrong while trying to fetch countries, please try again later.");
        } else {
            showErrorElement(errorElementId, "country-section", error.message);
        }
    }
    if (errorElementId === "city-error") {
        showErrorElement(errorElementId, "city-section", error.message);
    }
    if (errorElementId === "street-error") {
        showErrorElement(errorElementId, "street-section", error.message);
    }
    if (errorElementId === "house-number-error") {
        showErrorElement(errorElementId, "house-number-section", error.message);
    }
    if (errorElementId === "postal-code-error") {
        showErrorElement(errorElementId, "postal-code-section", error.message);
    }
    if (errorElementId === "checkbox-error") {
        showErrorElement(errorElementId, "checkbox-section", error.message);
    }
    if (errorElementId === "request-error") {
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
 * Interface for parsing the response from the back end
 */
interface ResponseRegisterData {
    username: string;
    authtoken: string;
}

/**
 * The function for login in the user. This is an async function!
 */
async function register(): Promise<void> {
    try {
        const registerData: RegisterData = getFormInput();
        const responseRegisterData: ResponseRegisterData = await createPost(registerData);
        setLocalStorage(registerData, responseRegisterData);

        // If the request doesn't return an error code and thus error then the login is succesful, so we can redirect.
        window.location.replace("/html/");
    } catch (error) {
        handleError(error as Error, "request-error");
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
 * Sets the username, email and authToken in localStorage.
 * @param responseData The data that was sent to the backend.
 * @param responseRegisterData The data that was gotten from the backend.
 * @author Dewin van Zaanen
 */
function setLocalStorage(responseData: RegisterData, responseRegisterData: ResponseRegisterData): void {
    localStorage.setItem("authToken", responseRegisterData.authToken);
    localStorage.setItem("username", responseData.getUsername());
    localStorage.setItem("email", responseData.getEmail());
}

/**
 TODO:
 * Data class for the login data and making the login call to the back end
 */
class RegisterData {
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
    const response = await fetch('http://localhost:4001/user/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error(response.status.toString());
    }

    const responseData: ResponseRegisterData = await response.json() as ResponseRegisterData;
    return responseData;
}

init();