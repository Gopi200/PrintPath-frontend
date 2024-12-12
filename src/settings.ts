async function init(): Promise<void> {
    console.log("Hello, world!");
    let email = "alicejohnson@example.com";
    try {
        let response = await fetch(`http://localhost:4001/settings/${email}/description`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
        let description = await response.json();
        console.log(description.description);
        if (description) {
            let aboutMe = document.getElementById("aboutMe")
            if (aboutMe) {
                aboutMe.innerText = description.description
            }
        }
    } catch (error) {
        console.error("Fetch error:", error);
    }
}

init();