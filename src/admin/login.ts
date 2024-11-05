import { RedirectError } from "../error.js";



function init(): void {
    document.getElementById("login-form").addEventListener("submit", (event) => {
        event.preventDefault();
        let Username = (document.getElementById("username") as HTMLInputElement).value;
        let Password = (document.getElementById("password") as HTMLInputElement).value;
        handleLogin(Username, Password);
    });
}

function handleLogin(Username: string, Password: string) {
    let error = document.getElementById("error-message");

    console.log("Username: " + Username);
    console.log("Password: " + Password);
    fetch("http://localhost:4001/admin/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify
            ({
                username: Username,
                password: Password
            })
    }).then(response => {
        if (response.status === 200) {
            alert("Login successful!");
            //window.location.href = "admin/contact.html";
        }
        else {
            error.textContent = "Invalid username or password.";
        }
    }).catch(error => {
        console.log("Error: " + error);
        RedirectError("500", "Internal server error.");
    });
}


init();