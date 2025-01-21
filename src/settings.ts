async function init(): Promise<void> {
    await getDescription();
    addEventListenerDescription()
}

function getEmail(): string | null{
    if(!localStorage.getItem('email')){
        return ''
    }
    else{
        return localStorage.getItem('email')
    }
}


async function getDescription():  Promise<void> {
    const email : string | null = getEmail();
    try {
        const response = await fetch(`http://localhost:4001/settings/${email}/description`,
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
    } catch (error) {
        console.error("Fetch error:", error);
    }
}


async function updateDescription():  Promise<void> {
    const aboutMe = document.getElementById('aboutMe') as HTMLTextAreaElement
    console.log(aboutMe.value)
    const email : string | null = getEmail();
    try {
        const response = await fetch(`http://localhost:4001/settings/${email}/description`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body : JSON.stringify({
                    "description": aboutMe.value
                })
            }
        );
        const failDescription = document.getElementById('failDescription') as HTMLElement
        const succesDescription = document.getElementById('succesDescription') as HTMLElement
        if(response.ok){
            if (succesDescription){
                succesDescription.style.display = "block"
                failDescription.style.display = "none"
                setTimeout(() => {
                    succesDescription.style.display = "none"
                }, 7500);
            }
        }
        else{
            if (failDescription){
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


 function addEventListenerDescription(): void{
    const saveButton = document.getElementById('saveAboutMe') as HTMLButtonElement
    saveButton.addEventListener('click', () => {
        updateDescription()
        .catch(error => console.error("Update description error:", error));
    })
}




await init();