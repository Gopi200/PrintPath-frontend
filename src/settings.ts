interface imageReturn {
    message: string,
    filePath: string,
}

async function init(): Promise<void> {
    await getDescription();
    await getAddress();
    addEventListeners()
}

/**
 * @author Dewin van Zaanen
 */
function getUsername(): string | null {
    if (!localStorage.getItem('username')) {
        return null;
    }
    else {
        return localStorage.getItem('username');
    }
}

/**
 * @author Dewin van Zaanen
 */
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

async function updateProfilePicture(): Promise<void> {
    const uploadpfp = document.getElementById('pfpupload') as HTMLFormElement
    console.log(typeof uploadpfp);
    if (uploadpfp.files[0]) {
        const response1 = await fetch('http://localhost:4001/images', {
            method: "POST",
            body: uploadpfp.files[0]
        })
        const response = await response1.json() as imageReturn
        const imgElement = document.getElementById('profilePic') as HTMLImageElement
        imgElement.src = 'http://' + response.filePath

        const responsedd = await fetch('http://localhost:4001/images', {
            method: "POST",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                "path": imgElement.src
            })
        });
        console.log(responsedd);
        // const RequestUpdate = await reponse.json()
        // console.log(RequestUpdate)

    }

}


function addEventListeners(): void {
    const uploadpfp = document.getElementById('pfpupload') as HTMLFormElement
    uploadpfp.addEventListener('change', () => {
        updateProfilePicture()
            .catch(error => console.error("Upload profile picture error:", error));
    });

    const descriptionSaveButton = document.getElementById('saveAboutMe') as HTMLButtonElement
    descriptionSaveButton.addEventListener('click', () => {
        updateDescription()
            .catch(error => console.error("Update description error:", error));
    });

    const addressSaveButton: HTMLInputElement = document.getElementById("save-address") as HTMLInputElement;
    addressSaveButton.addEventListener("click", () => {
        updateAddress().catch((error: Error) => { console.error("Update address error: ", error); });
    });
}

/**
 * @author Dewin van Zaanen
 */
interface ResponseAddressData {
    firstName: string;
    lastName: string;
    country: string;
    city: string;
    street: string;
    houseNumber: string;
    postalCode: string
}

/**
 * @author Dewin van Zaanen
 */
async function getAddress(): Promise<void> {
    try {
        const authToken: string | null = getAuthToken();
        if (authToken != null) {
            const response = await fetch(`http://localhost:4001/user/address`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": authToken
                    }
                }
            );
            const responseAddressData: ResponseAddressData = await response.json() as ResponseAddressData;
            prefillAddressData(responseAddressData);
        } else {
            throw new Error("AuthToken found.");
        }
    } catch (error) {
        console.error("Fetch error:", error);
    }
}

/**
 * @author Dewin van Zaanen
 */
function prefillAddressData(responseAddressData: ResponseAddressData): void {
    const firstName: HTMLInputElement | null = document.getElementById("first-name") as HTMLInputElement;
    const lastName: HTMLInputElement | null = document.getElementById("last-name") as HTMLInputElement;
    const country: HTMLInputElement | null = document.getElementById("country") as HTMLInputElement;
    const city: HTMLInputElement | null = document.getElementById("city") as HTMLInputElement;
    const street: HTMLInputElement | null = document.getElementById("street") as HTMLInputElement;
    const houseNumber: HTMLInputElement | null = document.getElementById("house-number") as HTMLInputElement;
    const postalCode: HTMLInputElement | null = document.getElementById("postal-code") as HTMLInputElement;

    firstName.value = responseAddressData.firstName;
    lastName.value = responseAddressData.lastName;
    country.value = responseAddressData.country;
    city.value = responseAddressData.city;
    street.value = responseAddressData.street;
    houseNumber.value = responseAddressData.houseNumber;
    postalCode.value = responseAddressData.postalCode;
}

/**
 * @author Dewin van Zaanen
 */
class AddressData {
    constructor(
        private firstName: string,
        private lastName: string,
        private country: string,
        private city: string,
        private street: string,
        private houseNumber: string,
        private postalCode: string
    ) { }
}

/**
 * @author Dewin van Zaanen
 */
async function updateAddress(): Promise<void> {
    hideAddressStatusMessages();
    const isInputValid: boolean = checkAddressInput();
    if (isInputValid) {
        const addressData: AddressData = getAddressData();
        const authToken: string | null = getAuthToken();
        try {
            if (authToken == null) {
                throw new Error("AuthToken could not be found.");
            }
            const response: Response = await fetch(`http://localhost:4001/user/address`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": authToken
                    },
                    body: JSON.stringify(addressData)
                }
            );

            console.log(response.ok);

            if (response.ok) {
                document.getElementById("success-address")!.style.display = "";
            } else {
                document.getElementById("fail-address")!.style.display = "";
            }

        } catch (error) {
            console.error("Fetch error:", error);
        }
    } else {
        document.getElementById("fail-address")!.style.display = "";
    }
}

/**
 * @author Dewin van Zaanen
 */
function hideAddressStatusMessages(): void {
    document.getElementById("success-address")!.style.display = "none";
    document.getElementById("fail-address")!.style.display = "none";
}

/**
 * @author Dewin van Zaanen
 */
function checkAddressInput(): boolean {
    let valid: boolean = true;
    const firstName: string | null = (document.getElementById("first-name") as HTMLInputElement).value;
    const lastName: string | null = (document.getElementById("last-name") as HTMLInputElement).value;
    const country: string | null = (document.getElementById("country") as HTMLInputElement).value;
    const city: string | null = (document.getElementById("city") as HTMLInputElement).value;
    const street: string | null = (document.getElementById("street") as HTMLInputElement).value;
    const houseNumber: string | null = (document.getElementById("house-number") as HTMLInputElement).value;
    const postalCode: string | null = (document.getElementById("postal-code") as HTMLInputElement).value;

    if (firstName.length <= 0) {
        valid = false;
    }
    if (lastName.length <= 0) {
        valid = false;
    }
    if (country.length <= 0) {
        valid = false;
    }
    if (city.length <= 0) {
        valid = false;
    }
    if (street.length <= 0) {
        valid = false;
    }
    if (houseNumber.length <= 0) {
        valid = false;
    }
    if (postalCode.length <= 0) {
        valid = false;
    }

    return valid;
}

/**
 * @author Dewin van Zaanen
 */
function getAddressData(): AddressData {
    const firstName: string | null = (document.getElementById("first-name") as HTMLInputElement).value;
    const lastName: string | null = (document.getElementById("last-name") as HTMLInputElement).value;
    const country: string | null = (document.getElementById("country") as HTMLInputElement).value;
    const city: string | null = (document.getElementById("city") as HTMLInputElement).value;
    const street: string | null = (document.getElementById("street") as HTMLInputElement).value;
    const houseNumber: string | null = (document.getElementById("house-number") as HTMLInputElement).value;
    const postalCode: string | null = (document.getElementById("postal-code") as HTMLInputElement).value;

    const addressData: AddressData = new AddressData(firstName, lastName, country, city, street, houseNumber, postalCode);
    return addressData;
}

await init();