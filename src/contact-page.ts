/**
 * Interface for parsing the response from the backend
 */
interface ContactPrefillData {
    name: string;
    email: string;
}

/**
 * Initialize function for the notifications page
 */
async function init(): Promise<void> {
    // Check if user is logged in before calling next function
    await new Contact().loadPrefillData();
}

/**
 * Class to handle contact specific functions
 */
class Contact {
    /**
     * Async function to prefill the contact data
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
     */
    private async getPrefillData(): Promise<ContactPrefillData | null> {
        //TODO: Add Auth header
        const response: Response = await fetch("http://localhost:4001/contact/prefill", { method: "GET" });

        if (response.status === 200) {
            return await response.json() as ContactPrefillData;
        } else {
            return null;
        }
    }

    /**
     * Function to fill the input fields
     * @param contactPrefillData Data to fill the fields
     */
    private fillInputFields(contactPrefillData: ContactPrefillData): void {
        const nameField: HTMLInputElement = document.getElementById("name") as HTMLInputElement;
        nameField.value = contactPrefillData.name;

        const emailField: HTMLInputElement = document.getElementById("email") as HTMLInputElement;
        emailField.value = contactPrefillData.email;
    }
}

/**
 * Anonymous async function call
 */
(async (): Promise<void> => {
    await init();
})()
.catch(() => {});