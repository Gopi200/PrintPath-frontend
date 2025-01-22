async function init(): Promise<void> {
    await getDescription();
    addEventListenerDescription()
}

function getUsername(): string | null {
    if (!localStorage.getItem('username')) {
        return null;
    }
    else {
        return localStorage.getItem('username');
    }
}

function getAuthToken(): string | null {
    if (!localStorage.getItem('authToken')) {
        return null;
    }
    else {
        return localStorage.getItem('authToken');
    }
}

async function getDescription(): Promise<void> {
    const username: string | null = getUsername();
    try {
        if (username != null) {
            const response = await fetch(`http://localhost:4001/user/${username}/description`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );
            const description = await response.json() as { description: string };
            if (description) {
                const aboutMe = document.getElementById("aboutMe") as HTMLTextAreaElement
                if (aboutMe) {
                    aboutMe.innerText = description.description
                }
            }
        } else {
            throw new Error("No username found.");
        }
    } catch (error) {
        console.error("Fetch error:", error);
    }
}


async function updateDescription(): Promise<void> {
    const aboutMe = document.getElementById('aboutMe') as HTMLTextAreaElement
    const authToken: string | null = getAuthToken();
    try {
        if (authToken == null) {
            throw new Error("AuthToken could not be found.");
        }
        const response = await fetch(`http://localhost:4001/user/description`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": authToken
                },
                body: JSON.stringify({
                    "description": aboutMe.value
                })
            }
        );
        const failDescription = document.getElementById('failDescription') as HTMLElement
        const succesDescription = document.getElementById('succesDescription') as HTMLElement
        if (response.ok) {
            if (succesDescription) {
                succesDescription.style.display = "block"
                failDescription.style.display = "none"
                setTimeout(() => {
                    succesDescription.style.display = "none"
                }, 7500);
            }
        }
        else {
            if (failDescription) {
                failDescription.style.display = "block"
                succesDescription.style.display = "none"
                setTimeout(() => {
                    failDescription.style.display = "none"
                }, 7500);
            }
        }
        const description = await response.json() as { description: string };
        if (!description) {
            console.log('something went wrong')
        }

    } catch (error) {
        console.error("Fetch error:", error);
    }


}


function addEventListenerDescription(): void {
    const saveButton = document.getElementById('saveAboutMe') as HTMLButtonElement
    saveButton.addEventListener('click', () => {
        updateDescription()
            .catch(error => console.error("Update description error:", error));
    })
}




await init();