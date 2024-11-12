import { RedirectError } from "../error.js";



function init(): void {

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            let Username = (document.getElementById("username") as HTMLInputElement).value;
            let Password = (document.getElementById("password") as HTMLInputElement).value;
            handleLogin(Username, Password);
            event.preventDefault();
        });
    }
    // handleLogin(Username, Password);
}

async function handleLogin(Username: string, Password: string) {

    let errorHtml = document.getElementById("error-message");
    if (errorHtml) {
        errorHtml.textContent = "";
    }
    console.log("Username: " + Username);
    console.log("Password: " + Password);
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
        //window.location.href = "admin/contact.html";
    }
    else if (response.status === 500) {
        RedirectError("500", "Internal server error. (/admin/login)");
    }
    else {
        if (errorHtml) {
            errorHtml.textContent = "Invalid username or password.";
        }
    }
    // .catch(error => {
    //     console.log("Error: " + error);
    //     RedirectError("500", "Internal server error.");
    // });
}


init();