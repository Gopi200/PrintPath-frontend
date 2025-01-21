/**
 * Interface for parsing the response from the backend
 *
 * @author Jordy Mol
 */
interface ContactPrefillData {
    name: string;
    email: string;
}

/**
 * Initialize function for the notifications page
 *
 * @author Jordy Mol
 * @returns { Promise<void> }
 */
async function init(): Promise<void> {
    (document.getElementById("confirm") as HTMLParagraphElement).style.visibility = "hidden";
    hideErrorText();

    const contactClass = new Contact();

    if (localStorage.getItem("authToken")) {
        await contactClass.loadPrefillData();
    }
    const formElement: HTMLFormElement = document.getElementById("form") as HTMLFormElement;
    formElement.addEventListener("submit",  (event) => {
        event.preventDefault();
        const formData = new FormData(formElement);
        const name = formData.get("name") as string;
        const email = formData.get("email") as string;
        const question = formData.get("question") as string;

        void contactClass.submitQuestion(name, email, question);
    });
}

/**
 * Function to hide the error text
 *
 * @author Jordy Mol
 * @returns { void }
 */
function hideErrorText(): void {
    Array.from(
        document.getElementsByClassName("error-text") as HTMLCollectionOf<HTMLParagraphElement>
    ).forEach((element: HTMLParagraphElement) => {
        element.style.visibility = "hidden";
    });
}

/**
 * Class to handle contact specific functions
 *
 * @author Jordy Mol
 */
class Contact {
    /**
     * Async function to prefill the contact data
     *
     * @author Jordy Mol
     * @returns { Promise<void> }
     */
    public async loadPrefillData(): Promise<void> {
        const prefillData: ContactPrefillData | null = await this.getPrefillData();

        if (prefillData === null) {
            return;
        }

        this.fillInputFields(prefillData);
    }

    /**
     * Async function to get the prefill data for the contact form
     *
     * @author Jordy Mol
     * @returns { Promise<ContactPrefillData | null> }
     */
    private async getPrefillData(): Promise<ContactPrefillData | null> {
        const response: Response = await fetch("http://localhost:4001/contact/prefill", {
            method: "GET",
            headers: { "Authorization" : localStorage.getItem("authToken")! },
        });

        if (response.status === 200) {
            return await response.json() as ContactPrefillData;
        } else {
            return null;
        }
    }

    /**
     * Function to fill the input fields
     *
     * @author Jordy Mol
     * @param contactPrefillData Data used to prefill the form
     * @returns { void }
     */
    private fillInputFields(contactPrefillData: ContactPrefillData): void {
        const nameField: HTMLInputElement = document.getElementById("name") as HTMLInputElement;
        nameField.value = contactPrefillData.name;

        const emailField: HTMLInputElement = document.getElementById("email") as HTMLInputElement;
        emailField.value = contactPrefillData.email;
    }

    /**
     * Async function to submit the question to the backend
     *
     * @author Jordy Mol
     * @param name Name of the person
     * @param email Email of the person
     * @param question Question of the person
     * @returns { Promise<void> }
     */
    public async submitQuestion(
        name: string,
        email: string,
        question: string
    ): Promise<void> {
        hideErrorText();
        const confirmationText: HTMLParagraphElement = document.getElementById("confirm") as HTMLParagraphElement;
        confirmationText.style.visibility = "hidden";
        const validated: boolean = this.validate(name, email, question);

        if (!validated) {
            return;
        }

        const submitButton: HTMLButtonElement = document.getElementById("submit-button") as HTMLButtonElement;
        submitButton.disabled = true;

        await fetch("http://localhost:4001/contact", {
            method: "POST",
            headers: { "content-type": "application/json;charset=UTF-8" },
            body: JSON.stringify({
                name: name,
                email: email,
                question: question
            })
        });

        confirmationText.style.visibility = "visible";
        (document.getElementById("question") as HTMLTextAreaElement).value = "";

        submitButton.disabled = false;
    }

    /**
     * Function to validate formfields
     *
     * @author Jordy Mol
     * @param key Key of formfield
     * @param value Value of formfield
     * @returns { boolean }
     */
    private validate(name: string, email: string, question: string): boolean {
        const fieldsToCheck = [
            {key: "name", value: name},
            {key: "email", value: email},
            {key: "question", value: question}
        ];

        let validated = true;

        fieldsToCheck.forEach((field) => {
            if (!field.value) {
                const errorElement: HTMLParagraphElement = document.getElementById(`${field.key}-error`) as HTMLParagraphElement;
                errorElement.innerText = "Please fill the field above";
                errorElement.style.visibility = "visible";
                validated = false;
            }
        });

        return validated;
    }
}

/**
 * Anonymous async function call
 *
 * @author Jordy Mol
 * @returns { Promise<void> }
 */
(async (): Promise<void> => {
    await init();
})()
.catch(() => {});