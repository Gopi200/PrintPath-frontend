/**
 * deze pagina is volledig geschreven door: Melissa Blankenburgh
 */

async function init() {
    const questions = await getFaqQuestions();
    handleResult(questions);
}

interface Question {
    topic: string,
    names: Array<string>,
    answers: Array<string>
}

async function getFaqQuestions(): Promise<Question[]> {
    // vraag de FAQ op
    const response = await fetch('http://127.0.0.1:4001/faqs');
    // sla de FAQ op in een variabele
    const result: Question[] = await response.json()
    // geef de variabele door aan de volgende functie
    return result;
}

function handleResult(results: Array<Question>) {
    for (let i = 0; i < results.length; i++) {
        const currentTopic: Question = results[i];
        sendToHTML(currentTopic);
    }
}

function sendToHTML(topic: Question) {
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

init() 