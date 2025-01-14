/**
 * zodra de pagina inlaadt, haal de vragen op uit de backend, en stuur ze per topic naar de HTML
 * @author Melissa Blankenburgh
 */
async function init() :Promise<void> {
    const questions = await getFaqQuestions();
    handleResult(questions);
}

/**
 * dit is een interface voor Questions. 
 * @author Melissa Blankenburgh
 */
interface Question {
    topic: string,
    names: Array<string>,
    answers: Array<string>
}

/**
 * haalt alle faq vragen op vanuit de backend/database en geeft hem door aan de volgende functie
 * @returns de data uit de database
 * @author Melissa Blankenburgh
 */
async function getFaqQuestions(): Promise<Question[]> {
    // vraag de FAQ op
    const response = await fetch('http://localhost:4001/faqs');
    // sla de FAQ op in een variabele
    const result: Question[] = await response.json() as Question[]
    // geef de variabele door aan de volgende functie
    return result;
}

/**
 * een functie die zegt: pak een topic en roep de functie aan om alle vragen hierbinnen naar de HTML te sturen
 * @param results de data vanuit de database
 * @author Melissa Blankenburgh
 */
function handleResult(results: Array<Question>):void {
    for (let i = 0; i < results.length; i++) {
        const currentTopic: Question = results[i];
        sendToHTML(currentTopic);
    }
}

/**
 * Deze functie zorgt dat alle vragen binnen een bepaald topic in de HTML komen te staan
 * @param topic De topic waarbinnen we op dit moment zitten te werken.
 * @author Melissa Blankenburgh
 */
function sendToHTML(topic: Question):void {
    for (let i = 0; i < topic.names.length; i++) {
        //bepaal welke unordered list we nodig hebben
        const ul = document.getElementById(topic.topic)!;
        //creëer een niew 'li' element met een 'a' element erin
        const li: HTMLElement = document.createElement("li");

        // creëer de p-elementen waar de tekst in komt
        const questionP: HTMLElement = document.createElement("p");
        const answerP: HTMLElement = document.createElement("p");

        // bepaal wat de inhoud van het nieuwe element wordt
        const question = document.createTextNode(topic.names[i]);
        const answer = document.createTextNode(topic.answers[i]);

        // voeg classes toe aan de p-elementen
        questionP.className = "questionTitle";
        answerP.className = "hidden";

        li.addEventListener("click", () => {
            answerP.classList.toggle("hidden")
        })

        // zet de tekst in de nieuwe li, en dan deze li in de ul
        li.appendChild(questionP);
        questionP.appendChild(question);
        li.appendChild(answerP);
        answerP.appendChild(answer);
        ul.appendChild(li);

    }
}
/**
 * stupid function made so ESLint will stop crying
 */
(async (): Promise<void> =>{
    await init();
})()
.catch(() => {})