/**
 * pakt de topic uit de url, bepaalt wat de inhoud van de h1 wordt, vraagt de faq-vragen op uit de backend, zet de resultaten in html-formaat en stuur dit naar de pagina
 * @author Melissa Blankenburgh
 */
async function init():Promise<void> {
    const topic = getTopic()
    setTitle(topic)
    const questions = await getFaqQuestions(topic)
    sendToHTML(questions);
}

/**
 * dit is een interface voor Questions. 
 * @author Melissa Blankenburgh
 */
interface topic {
    questions: Array<string>,
    answers: Array<string>
}

/**
 * vraag de alle FAQ vragen van de topic op vanuit de backend
 * @author Melissa Blankenburgh
 * @param topic: De topic waarbinnen wij zoeken
 */
async function getFaqQuestions(topic: string | null): Promise<topic> {
    const response = await fetch(`http://localhost:4001/topic/${topic}`);
    const result = await response.json() as topic
    console.log(result);
    return result;
}
/**
 * Kijkt naar de tekst na de vraagteken in de url en stuur de value hiervan terug
 * @author Melissa Blankenburgh
 * @returns de topic waar deze pagina over gaat
 */
function getTopic(): string | null {
    const queryString: string = window.location.search;
    const urlParams: URLSearchParams = new URLSearchParams(queryString);
    return urlParams.get('topic');
}

/**
 * stuurt alle meegegeven vragen naar de HTML
 * @author Melissa Blankenburgh
 * @param results De resultaten van de vorige functie, deze is any. Dit was bedoeld als tijdelijke oplossing om te zorgen dat het werkt. Ik had hier natuurlijk een interface van moeten maken
 */
function sendToHTML(results: topic):void {
    for (let i = 0; i < results.questions.length; i++) {
        const article = document.getElementById("questions")!;
        //creëer een niew 'section' element met een 'a' element erin
        const section: HTMLElement = document.createElement("section");
        section.className = "questionBox"
        const QuestionParagraph = document.createElement("p");
        const AnswerParagraph = document.createElement("p");
        const ReadMoreParagraph = document.createElement("p");

        // bepaal wat de inhoud van de nieuwe elementen wordt
        const question = document.createTextNode(results.questions[i]);
        const answer = document.createTextNode(results.answers[i]);
        const readMore = document.createTextNode("read more")


        QuestionParagraph.className = "question";
        AnswerParagraph.classList.add("answer", "closed");
        ReadMoreParagraph.className = "readMore";
        section.addEventListener("click", () => {
            AnswerParagraph.classList.toggle("closed")
            if (ReadMoreParagraph.innerText === "read more") {
                ReadMoreParagraph.innerText = "read less";
            } else {
                ReadMoreParagraph.innerText = "read more";
            }
        })


        // nest alle nieuwe nodes op correcte wijze
        QuestionParagraph.appendChild(question)
        AnswerParagraph.appendChild(answer);
        ReadMoreParagraph.appendChild(readMore);
        section.appendChild(QuestionParagraph);
        section.appendChild(AnswerParagraph);
        section.appendChild(ReadMoreParagraph);

        // zet alles in de HTML
        article.appendChild(section);
    }
}

/**
 * zorg dat de h1 bovenaan de pagina verandert om de gekozen topic te bevatten
 * @author Melissa Blankenburgh
 * @param topic de topic die de titel moet bevatten
 */
function setTitle(topic: string | null):void {
    if (typeof topic == "string") {
        document.getElementById("topic")!.innerText = "Questions in the topic '" + topic + "'";
    } else {
        document.getElementById("topic")!.innerText = "error";
    }
}

/**
 * stupid function made so ESLint will stop crying
 */
(async (): Promise<void> =>{
    await init();
})()
.catch(() => {})