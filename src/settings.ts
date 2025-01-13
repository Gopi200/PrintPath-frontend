
/**
     * @author Bart Nieman
*/
async function init(): Promise<void> {
    await getDescription();
    addEventListenerDescription()
}

/**
     * @author Bart Nieman
*/
function getUserData(){
    if(localStorage.getItem('email')){
        return localStorage.getItem('email')
    }
    else{
        window.location.href = 'login'
        return ''
    }
}

/**
     * @author Bart Nieman
*/
async function getDescription() {
    let email: string | null = getUserData()
    try {
        let response = await fetch(`http://localhost:4001/settings/${email}/description`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
        const description: { description: string } = await response.json() as { description: string };
        if (description) {
            const aboutMe = document.getElementById("aboutMe") as HTMLTextAreaElement
            if (aboutMe) {
                aboutMe.innerText = description.description
            }
        }
    } catch (error) {
    }
}

/**
     * @author Bart Nieman
*/
async function updateDescription() {
    const aboutMe = document.getElementById('aboutMe') as HTMLTextAreaElement
    let email: string | null = getUserData()
    try {
        let response = await fetch(`http://localhost:4001/settings/${email}/description`,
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
        let failDescription = document.getElementById('failDescription') as HTMLElement
        let succesDescription = document.getElementById('succesDescription') as HTMLElement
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
        const description: { description: string } = await response.json() as { description: string };
        if (description) {
            console.log(description)
        }
    } catch (error) {
    }


}

/**
     * @author Bart Nieman
*/
async function addEventListenerDescription(){
    const saveButton = document.getElementById('saveAboutMe') as HTMLButtonElement
    saveButton.addEventListener('click',  () =>{
        updateDescription()
    })
}




init();