import { RedirectError } from "../error.js";
/**
     * @author Bart Nieman
*/
function init(): void {
    const togglePassword: HTMLImageElement = document.getElementById('toggle-password') as HTMLImageElement;
    if (togglePassword) {
        togglePassword.addEventListener('click', function () {
            handlePasswordEye();
        });
    }

    const loginForm: HTMLFormElement = document.getElementById("login-form") as HTMLFormElement;
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            const username = (document.getElementById("username") as HTMLInputElement).value;
            const password = (document.getElementById("password") as HTMLInputElement).value;
            handleLogin(username, password);
            event.preventDefault();
        });
    }
}
/**
     * @author Bart Nieman
*/
async function handleLogin(Username: string, Password: string) {
    try {
        let errorHtml = document.getElementById("error-message") as HTMLElement;
        if (errorHtml) {
            errorHtml.textContent = "";
        }
        let response = await fetch("http://localhost:4001/admin/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify
                ({
                    username: Username,
                    password: Password
                })
        })
        if (response.status === 200) {
            alert("Login successful!");
            window.location.href = "admin/contact.html";
        }
        else if (response.status === 500) {
            RedirectError("500", "Internal server error. (/admin/login)");
        }
        else {
            if (errorHtml) {
                errorHtml.textContent = "Invalid username or password.";
            }
        }
    }
    catch (error) {
        RedirectError("500", "Something went wrong, try again later!");
    }
}
/**
     * @author Bart Nieman
*/
function handlePasswordEye() {
    const passwordInput = document.getElementById("password") as HTMLInputElement;
    const passwordEye = document.getElementById("toggle-password") as HTMLImageElement;
    if (passwordEye) {

        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            passwordEye.src = "../../assets/eye-key-look-password-security-see-svgrepo-com.svg";

        }
        else if (passwordInput.type === "text") {
            passwordInput.type = "password";
            passwordEye.src = "../../assets/eye-password-hide-svgrepo-com.svg";
        }
    }
}

init();