async function init(){
    const questions = await getFaqQuestions();
    // sortQuestions(await getFaqQuestions())
    handleResult(questions);
}

interface Question {
    topic: string,
    names: Array<string>,
}

async function getFaqQuestions():Promise<Question[]> {
    // vraag de FAQ op
    const response = await fetch('http://127.0.0.1:4001/faqs');
    // sla de FAQ op in een variabele
    const result:Question[] = await response.json()
    // geef de variabele door aan de volgende functie
    return result;
}

function handleResult(results:Array<Question>){
    for (let i = 0; i < results.length; i++) {
        const currentTopic:Question = results[i];
        sendToHTML(currentTopic);
    }
}

function sendToHTML(topic:Question){
    for (let i = 0; i < topic.names.length; i++) {
        //bepaal welke unordered list we nodig hebben
        const correctUl = document.getElementById(topic.topic)!
        //creëer een niew 'li' element met een 'a' element erin
        const node:HTMLElement = document.createElement("li")

        // bepaal wat de inhoud van het nieuwe element wordt
        const nodeContent = document.createTextNode(topic.names[i])
        
        node.appendChild(nodeContent)
        correctUl.appendChild(node);

    }
}

init() 