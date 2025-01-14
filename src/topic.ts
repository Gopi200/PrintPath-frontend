/**
 * deze pagina is volledig geschreven door: Melissa Blankenburgh
 */

/**
 * pakt de topic uit de url
 * bepaalt wat de inhoud van de h1 wordt
 * vraagt de faq-vragen op uit de backend
 * zet de resultaten in html-formaat en stuur dit naar de pagina
 */
async function init() {
    const topic = getTopic()
    setTitle(topic)
    const questions = await getFaqQuestions(topic)
    sendToHTML(questions);
}
/**
 * @author Melissa
 * @param topic: vraag de vragen binnen deze topic op
 * vraag de FAQ op,
 * sla de FAQ op in een variabele
 *  geef de variabele door aan de volgende functie
 */
async function getFaqQuestions(topic: string | null) {
    const response = await fetch(`http://localhost:4001/topic/${topic}`);
    const result = await response.json()
    return result;
}
/**
 * @author Melissa
 * kijk naar de tekst na het vraagteken in de url
 * verander deze tekst in een bruikbare parameter
 * geef deze parameter door naar de volgende functie
 * @returns 
 */
function getTopic(): string | null {
    const queryString: string = window.location.search;
    const urlParams: URLSearchParams = new URLSearchParams(queryString);
    return urlParams.get('topic');
}

/**
 * selecteer de juiste article uit de HTML via de DOM
 * creëer een niew 'section' element met een 'a' element erin
 * bepaal wat de inhoud van de nieuwe elementen wordt
 * nest alle nieuwe nodes op correcte wijze
 * zet alles in de HTML
 * @param results De resultaten van de vorige functie, deze is any. Dit was bedoeld als tijdelijke oplossing om te zorgen dat het werkt. Ik had hier natuurlijk een interface van moeten maken
 */
function sendToHTML(results: any) {
    for (let i = 0; i < results.questions.length; i++) {
        const article = document.getElementById("questions")!;
        //creëer een niew 'section' element met een 'a' element erin
        const section: HTMLElement = document.createElement("section");
        section.className = "questionBox"
        const P1 = document.createElement("p");
        const P2 = document.createElement("p");
        const P3 = document.createElement("p");

        // bepaal wat de inhoud van de nieuwe elementen wordt
        const question = document.createTextNode(results.questions[i]);
        const answer = document.createTextNode(results.answers[i]);
        const readMore = document.createTextNode("read more")


        P1.className = "question";
        P2.classList.add("answer", "closed");
        P3.className = "readMore";
        section.addEventListener("click", () => {
            P2.classList.toggle("closed")
            if (P3.innerText === "read more") {
                P3.innerText = "read less";
            } else {
                P3.innerText = "read more";
            }
        })


        // nest alle nieuwe nodes op correcte wijze
        P1.appendChild(question)
        P2.appendChild(answer);
        P3.appendChild(readMore);
        section.appendChild(P1);
        section.appendChild(P2);
        section.appendChild(P3);

        // zet alles in de HTML
        article.appendChild(section);
    }
}

/**
 * zorg dat de h1 bovenaan de pagina verandert om de gekozen topic te bevatten
 * @param topic de topic die de titel moet bevatten
 */
function setTitle(topic: string | null) {
    if (typeof topic == "string") {
        document.getElementById("topic")!.innerText = "Questions in the topic '" + topic + "'";
    } else {
        document.getElementById("topic")!.innerText = "error";
    }
}

init()