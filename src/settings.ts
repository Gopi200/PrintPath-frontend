interface imageReturn {
    message: string,
    filePath: string,
}

async function init(): Promise<void> {
    await getDescription();
    addEventListenerDescriptions()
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

async function updateProfilePicture(): Promise<void> {
    const uploadpfp = document.getElementById('pfpupload') as HTMLFormElement
    if(uploadpfp.files[0]){
        const response1 = await fetch('http://localhost:4001/images', {
            method : "POST",
            body: uploadpfp.files[0]
        })
        const response = await response1.json() as imageReturn
        const imgElement = document.getElementById('profilePic') as HTMLImageElement
        imgElement.src = 'http://' + response.filePath

        const RequestUpdate1 = await fetch('http://localhost:4001/images', {
            method : "POST",
            headers : {
            'Content-Type': 'application/json'
        },
            body: JSON.stringify({
                "path" : imgElement.src,
                "email" : getEmail()
            })
        })
        const RequestUpdate = await RequestUpdate1.json()
        console.log(RequestUpdate)

    }

}


 function addEventListenerDescriptions(): void{
    const saveButton = document.getElementById('saveAboutMe') as HTMLButtonElement
    saveButton.addEventListener('click', () => {
        updateDescription()
        .catch(error => console.error("Update description error:", error));
    })

    const uploadpfp = document.getElementById('pfpupload') as HTMLFormElement
    uploadpfp.addEventListener('change', () => {
        updateProfilePicture()
        .catch(error => console.error("Upload profile picture error:", error));
    })
}




await init();