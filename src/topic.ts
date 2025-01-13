/**
 * deze pagina is volledig geschreven door: Melissa Blankenburgh
 */

async function init() {
    const topic = getTopic()
    setTitle(topic)
    const questions = await getFaqQuestions(topic)
    sendToHTML(questions);
}

async function getFaqQuestions(topic: string | null) {
    // vraag de FAQ op
    const response = await fetch(`http://127.0.0.1:4001/topic/${topic}`);
    // sla de FAQ op in een variabele
    const result = await response.json()
    // geef de variabele door aan de volgende functie
    return result;
}

function getTopic() {
    // kijk naar de tekst na het vraagteken in de url
    const queryString: string = window.location.search;
    // verander deze tekst in een bruikbare parameter
    const urlParams: URLSearchParams = new URLSearchParams(queryString);
    // geef deze parameter door naar de volgende functie
    return urlParams.get('topic');
}

function sendToHTML(results: any) {
    for (let i = 0; i < results.questions.length; i++) {
        const article = document.getElementById("questions")!;
        //creëer een niew 'section' element met een 'a' element erin
        const section: HTMLElement = document.createElement("section");
        section.className = "questionBox"
        const P1 = document.createElement("p");
        const P2 = document.createElement("p");
        const P3 = document.createElement("p");

        // const a:HTMLAnchorElement =document.createElement("a");
        // a.href=`faqQuestion?q=${results.questions[i]}`;

        // bepaal wat de inhoud van de nieuwe elementen wordt
        const question = document.createTextNode(results.questions[i]);
        const answer = document.createTextNode(results.answers[i] + "...");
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
        // a.appendChild(section);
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

function setTitle(topic: string | null) {
    if (typeof topic == "string") {
        document.getElementById("topic")!.innerText = "Questions in the topic '" + topic + "'";
    } else {
        document.getElementById("topic")!.innerText = "error";
    }
}

init()