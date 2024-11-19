async function init(){
    const topic = getTopic()
    const questions = await getFaqQuestions(topic)
    sendToHTML(questions);
}

async function getFaqQuestions(topic:string | null) {
    // vraag de FAQ op
    const response = await fetch('http://127.0.0.1:4001/topic/' + topic);
    // sla de FAQ op in een variabele
    const result = await response.json()
    // geef de variabele door aan de volgende functie
    console.log(result)
    return result;
}

function getTopic(){
    // kijk naar de tekst na het vraagteken in de url
    const queryString:string = window.location.search;
    // verander deze tekst in een bruikbare parameter
    const urlParams: URLSearchParams = new URLSearchParams(queryString);
    // geef deze parameter door naar de volgende functie
    return urlParams.get('topic');
}

function sendToHTML(results:Array<string>){
    for (let i = 0; i < results.length; i++) {
        //bepaal welke unordered list we nodig hebben
        const ul = document.getElementById("questions")!
        //creëer een niew 'li' element met een 'a' element erin
        const node:HTMLElement = document.createElement("li")
        const a:HTMLAnchorElement =document.createElement("a")
        a.href=`faqQuestion?q=${results[i]}`

        // bepaal wat de inhoud van het nieuwe element wordt
        const nodeContent = document.createTextNode(results[i])
        
        // zet de tekst in de nieuwe li, en dan deze li in de ul
        a.appendChild(node)
        node.appendChild(nodeContent)
        ul.appendChild(a);

    }
}

init()