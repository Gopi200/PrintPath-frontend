async function init(): Promise<void> {
    await getDescription();

    addEventListenerDescription()
}


async function getDescription() {
    let email : string = "alicejohnson@example.com";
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
        console.log(description.description);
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


async function updateDescription() {
    const aboutMe = document.getElementById('aboutMe') as HTMLTextAreaElement
    console.log(aboutMe.value)
    let email : string = "alicejohnson@example.com";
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
        const description: { description: string } = await response.json() as { description: string };
        console.log(description.description);
        if (description) {
            console.log(description)
        }
        else{
            console.log('something went wrong')
        }
    } catch (error) {
        console.error("Fetch error:", error);
    }


}


async function addEventListenerDescription(){
    const saveButton = document.getElementById('saveAboutMe') as HTMLButtonElement
    saveButton.addEventListener('click',  () =>{
        updateDescription()
    })
}




init();