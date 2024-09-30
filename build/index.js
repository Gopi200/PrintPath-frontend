var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
//npx http-server
//http://localhost:8080
/**
 * Initialize function for the index.html page
 */
function init() {
    const btn = document.getElementById("submitButton");
    btn.addEventListener('click', () => __awaiter(this, void 0, void 0, function* () { yield handleSubmitButton(); }));
}
/**
 * Call back function of the submit button
 */
function handleSubmitButton() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            hideErrorMessages();
            checkInput();
            yield login();
        }
        catch (error) {
            handleError(error);
        }
    });
}
/**
 * Function for hiding old error messages when the sumbit button is pressed
 */
function hideErrorMessages() {
    hideHTMLElement("userNameError");
    hideHTMLElement("passwordError");
}
/**
 * Helper function for hinding an HTML-element
 *
 * @param id The id of the HTML-element
 */
function hideHTMLElement(id) {
    const errorElement = document.getElementById(id);
    if (errorElement !== null) {
        errorElement.setAttribute("class", "hidden");
    }
}
/**
 * Function handling of an error if one was thrown
 *
 * @param error The error which was thrown
 */
function handleError(error) {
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
function showErrorElement(id, idParent, message) {
    let errorElement = document.getElementById(id);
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
function addElementToParent(element, idParent) {
    const parent = document.getElementById(idParent);
    parent.appendChild(element);
}
/**
 * Helper function for creating an error HTML-element
 * @param id The id of the error HTML-element
 * @param errorMessage The error message which will be displayed
 * @returns An HTML-element (<p></p>) for displaying the given error message
 */
function createErrorElement(id, errorMessage) {
    const userNameError = document.createElement("p");
    userNameError.innerText = errorMessage;
    userNameError.setAttribute("id", id);
    return userNameError;
}
/**
 * Helper function for checking the input of an user of client side
 */
function checkInput() {
    checkInputUserName();
    checkInputPassword();
}
/**
 * Function for checking the input of the password by the user
 */
function checkInputPassword() {
    const password = document.getElementById("password");
    if (password.value === "") {
        throw new Error("password");
    }
}
/**
 * Function for checking the input of the user name by the user
 */
function checkInputUserName() {
    const userName = document.getElementById("userName");
    if (userName.value === "") {
        throw new Error("userName");
    }
}
/**
 * The function for login in the user. This is an async function!
 */
function login() {
    return __awaiter(this, void 0, void 0, function* () {
        const userName = document.getElementById("userName");
        const password = document.getElementById("password");
        const loginData = new LoginData(userName.value, password.value);
        const result = yield createPost(loginData);
        console.log(`${result._userName} ${result.password}`);
    });
}
/**
 * Data class for the login data and making the login call to the back end
 */
class LoginData {
    /**
     * Constructor for making an object of the LoginData class
     */
    constructor(_userName, password) {
        this._userName = _userName;
        this.password = password;
    }
    /**
     * User name getter
     * @returns The value of userName
     */
    getUserName() {
        return this._userName;
    }
    /**
     * User name setter
     */
    set userName(value) {
        this._userName = value;
    }
}
/**
 * The function for posting the user data to the back end. This is an async function!
 */
function createPost(data) {
    return __awaiter(this, void 0, void 0, function* () {
        const response = yield fetch('http://localhost:4001/user/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            throw new Error(`Error creating post: ${response.statusText}`);
        }
        const responseData = yield response.json();
        console.log(responseData._userName);
        return responseData;
    });
}
//Function call
init();
export {};
