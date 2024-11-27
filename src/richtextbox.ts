
function init() {
    createBox();
    setEventListeners();
    const textarea: HTMLElement = document.getElementById("textarea") as HTMLElement;
    textarea.addEventListener("keypress", (key) => { listKey(key, textarea) })
}

function listKey(key: KeyboardEvent, textarea: HTMLElement) {
    if (key.key == "Enter") {
        key.preventDefault();
        textarea.innerHTML += "<br>";
    }
}

function createBox() {

    let box = createFrame()[0] as HTMLElement;
    let boxnav = createFrame()[1] as HTMLElement;
    let boldButton = createBoldButton() as HTMLButtonElement;
    let italicButton = createItalicButton() as HTMLButtonElement;
    let underlineButton = createUnderlineButton() as HTMLButtonElement;
    let lineStrikeButton = createLineStrikeButton() as HTMLButtonElement;
    let imageButton = createImageButton() as HTMLInputElement;
    let imageLabel = createImageLabel() as HTMLLabelElement;
    let unorderedListButton = createUnorderedListButton() as HTMLImageElement;
    let orderedlistButton = createOrderedlistButton() as HTMLImageElement;
    let textAlign = createTextAlign() as HTMLSelectElement;
    let textarea = createTextarea() as HTMLTextAreaElement;
    let submitButton = createSubmitButton() as HTMLButtonElement;

    document.body.appendChild(box);
    box.appendChild(boxnav);
    boxnav.appendChild(boldButton);
    boxnav.appendChild(italicButton);
    boxnav.appendChild(underlineButton);
    boxnav.appendChild(lineStrikeButton);
    boxnav.appendChild(imageButton);
    boxnav.appendChild(imageLabel);
    boxnav.appendChild(unorderedListButton);
    boxnav.appendChild(orderedlistButton);
    boxnav.appendChild(textAlign);
    box.appendChild(textarea);
    box.appendChild(submitButton);
}

function createFrame() {
    let box = document.createElement("section");
    box.style.width = "500px";
    let boxnav = document.createElement("nav");
    boxnav.style.width = "100%";
    boxnav.style.paddingRight = "12px";
    boxnav.style.height = "50px";
    boxnav.style.backgroundColor = "gray";
    boxnav.style.color = "white";
    boxnav.style.display = "flex";
    boxnav.style.justifyContent = "left";
    boxnav.style.borderRadius = "5px 5px 0px 0px";

    return [box, boxnav];
}

function createBoldButton() {
    let boldButton = document.createElement("button") as HTMLButtonElement;
    boldButton.textContent = "B";
    boldButton.style.width = "50px";
    boldButton.style.height = "80%";
    boldButton.style.margin = "5px";
    boldButton.style.backgroundColor = "black";
    boldButton.style.color = "white";
    boldButton.style.border = "none";
    boldButton.style.borderRadius = "5px";
    boldButton.style.alignContent = "left";
    boldButton.style.cursor = "pointer";
    boldButton.id = "boldButton";

    return boldButton;
}

function createItalicButton() {
    let italicButton = document.createElement("button") as HTMLButtonElement;
    italicButton.id = "italicButton";
    italicButton.textContent = "I";
    italicButton.style.width = "50px";
    italicButton.style.height = "80%";
    italicButton.style.margin = "5px";
    italicButton.style.backgroundColor = "black";
    italicButton.style.color = "white";
    italicButton.style.border = "none";
    italicButton.style.borderRadius = "5px";
    italicButton.style.alignContent = "left";
    italicButton.style.cursor = "pointer";

    return italicButton;
}

function createUnderlineButton() {
    let underlineButton = document.createElement("button") as HTMLButtonElement;
    underlineButton.id = "underlineButton";
    underlineButton.textContent = "U";
    underlineButton.style.width = "50px";
    underlineButton.style.height = "80%";
    underlineButton.style.margin = "5px";
    underlineButton.style.backgroundColor = "black";
    underlineButton.style.color = "white";
    underlineButton.style.border = "none";
    underlineButton.style.borderRadius = "5px";
    underlineButton.style.alignContent = "left";
    underlineButton.style.cursor = "pointer";

    return underlineButton;
}

function createLineStrikeButton() {
    let lineStrikeButton = document.createElement("button");
    lineStrikeButton.id = "strikeThroughButton";
    lineStrikeButton.textContent = "S";
    lineStrikeButton.style.width = "50px";
    lineStrikeButton.style.height = "80%";
    lineStrikeButton.style.margin = "5px";
    lineStrikeButton.style.backgroundColor = "black";
    lineStrikeButton.style.color = "white";
    lineStrikeButton.style.border = "none";
    lineStrikeButton.style.borderRadius = "5px";
    lineStrikeButton.style.alignContent = "left";
    lineStrikeButton.style.cursor = "pointer";

    return lineStrikeButton;
}

function createImageButton() {
    let imageButton = document.createElement("input") as HTMLInputElement;
    imageButton.id = "imageButton";
    imageButton.type = "file";
    imageButton.accept = "image/*";
    imageButton.style.display = "none";



    return imageButton;
}

function createImageLabel() {

    let imageLabel = document.createElement("label") as HTMLLabelElement;
    imageLabel.htmlFor = "imageButton";
    imageLabel.style.width = "40px";
    imageLabel.style.height = "60%";
    imageLabel.style.margin = "5px";
    imageLabel.style.backgroundColor = "white";
    imageLabel.style.padding = "5px";
    imageLabel.style.color = "white";
    imageLabel.style.borderRadius = "5px";
    imageLabel.style.alignContent = "left";
    imageLabel.style.cursor = "pointer";


    let image = document.createElement("img") as HTMLImageElement;
    image.src = "../../assets/image.png";
    image.style.width = "40px";
    image.style.height = "100%";
    imageLabel.appendChild(image);

    return imageLabel;
}

function createUnorderedListButton() {
    let unorderedListButton = document.createElement("img") as HTMLImageElement;
    unorderedListButton.src = "../../assets/list_8094023.png"
    unorderedListButton.style.width = "40px";
    unorderedListButton.style.height = "60%";
    unorderedListButton.style.margin = "5px";
    unorderedListButton.style.padding = "5px";
    unorderedListButton.style.backgroundColor = "white";
    unorderedListButton.style.color = "white";
    unorderedListButton.style.border = "none";
    unorderedListButton.style.borderRadius = "5px";
    unorderedListButton.style.alignContent = "left";
    unorderedListButton.style.cursor = "pointer";

    return unorderedListButton;
}

function createOrderedlistButton() {
    let orderedlistButton = document.createElement("img") as HTMLImageElement;
    orderedlistButton.src = "../../assets/numbering_5918513.png"
    orderedlistButton.style.width = "40px";
    orderedlistButton.style.height = "60%";
    orderedlistButton.style.margin = "5px";
    orderedlistButton.style.padding = "5px";
    orderedlistButton.style.backgroundColor = "white";
    orderedlistButton.style.color = "white";
    orderedlistButton.style.border = "none";
    orderedlistButton.style.borderRadius = "5px";
    orderedlistButton.style.alignContent = "left";

    return orderedlistButton;
}

function createTextAlign() {
    let textAlign = document.createElement("select");
    textAlign.id = "textAlign";
    textAlign.style.width = "100px";
    textAlign.style.height = "80%";
    textAlign.style.margin = "5px";
    textAlign.style.backgroundColor = "white";
    textAlign.style.color = "black";
    textAlign.style.border = "none";
    textAlign.style.borderRadius = "5px";
    textAlign.style.alignContent = "left";
    textAlign.options.add(new Option("Left", "left"));
    textAlign.options.add(new Option("Center", "center"));
    textAlign.options.add(new Option("Right", "right"));
    textAlign.style.cursor = "pointer";

    return textAlign;
}

function createTextarea() {
    let textarea = document.createElement("section") as HTMLElement;
    textarea.id = "textarea";
    textarea.contentEditable = "true";
    textarea.style.padding = "5px";
    textarea.style.width = "100%";
    textarea.style.height = "300px";
    textarea.style.color = "black";
    textarea.style.alignContent = "left";
    textarea.style.borderRadius = "0px 0px 5px 5px";
    textarea.style.fontFamily = "Arial, Helvetica, sans - serif";
    textarea.style.resize = "none";
    textarea.style.overflow = "auto";
    textarea.style.cursor = "pointer";
    textarea.style.border = "1px solid black";

    return textarea;
}

function createSubmitButton() {
    let submitButton = document.createElement("button");
    submitButton.id = "submit";
    submitButton.textContent = "Submit";
    submitButton.style.width = "100px";
    submitButton.style.height = "30px";
    submitButton.style.backgroundColor = "black";
    submitButton.style.color = "white";
    submitButton.style.border = "none";
    submitButton.style.borderRadius = "5px";
    submitButton.style.alignContent = "center";
    submitButton.style.margin = "5px";
    submitButton.style.position = "absolute";
    submitButton.style.cursor = "pointer";

    return submitButton;
}

function setEventListeners() {
    let totalText = document.getElementById("textarea") as HTMLElement;
    let boldButton = document.getElementById("boldButton") as HTMLButtonElement;
    let italicButton = document.getElementById("italicButton") as HTMLButtonElement;
    let strikeThroughButton = document.getElementById("strikeThroughButton") as HTMLButtonElement;
    let underlineButton = document.getElementById("underlineButton") as HTMLButtonElement;
    let textAlign = document.getElementById("textAlign") as HTMLSelectElement;
    let imageButton = document.getElementById("imageButton") as HTMLInputElement;

    let submitButton = document.getElementById("submit") as HTMLButtonElement;



    /**
     * event listener for bold button (click)
     * @see getSelected()
     * @author Bart Nieman
     * Gets the whole value of the text area and replaces the selected text with bold with 2 white spaces so you don't get stuck in an infite loop of bold
     */
    boldButton.addEventListener("click", () => {
        let totalText = document.getElementById("textarea") as HTMLElement;
        console.log('bold got clicked');
        let selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {

            let range = selection.getRangeAt(0);
            console.log(range);
            let boldElement = document.createElement("b");
            boldElement.appendChild(range.extractContents());
            range.deleteContents();
            range.insertNode(boldElement);


            let zeroWidthSpace = document.createTextNode("\u200B");
            range.setStartAfter(boldElement);
            range.setEndAfter(boldElement);
            console.log(range);
            range.insertNode(zeroWidthSpace);

            range.setStartAfter(zeroWidthSpace);
            range.setEndAfter(zeroWidthSpace);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    });

    italicButton.addEventListener("click", () => {
        let totalText = document.getElementById("textarea") as HTMLElement;
        console.log('italic got clicked');
        let selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            let range = selection.getRangeAt(0);
            let italicElement = document.createElement("i");
            italicElement.appendChild(range.extractContents());
            range.deleteContents();
            range.insertNode(italicElement);

            let zeroWidthSpace = document.createTextNode("\u200B");
            range.setStartAfter(italicElement);
            range.setEndAfter(italicElement);
            range.insertNode(zeroWidthSpace);

            range.setStartAfter(zeroWidthSpace);
            range.setEndAfter(zeroWidthSpace);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    });

    underlineButton.addEventListener("click", () => {
        let totalText = document.getElementById("textarea") as HTMLElement;
        console.log('underline got clicked');

        let selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            let range = selection.getRangeAt(0);
            let underlineElement = document.createElement("u");
            underlineElement.appendChild(range.extractContents());
            range.deleteContents();
            range.insertNode(underlineElement);

            let zeroWidthSpace = document.createTextNode("\u200B");
            range.setStartAfter(underlineElement);
            range.setEndAfter(underlineElement);
            range.insertNode(zeroWidthSpace);

            range.setStartAfter(zeroWidthSpace);
            range.setEndAfter(zeroWidthSpace);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    });

    strikeThroughButton.addEventListener("click", () => {
        let totalText = document.getElementById("textarea") as HTMLElement;
        console.log('Strike through got clicked');
        let selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
            let range = selection.getRangeAt(0);
            let strikeThroughElement = document.createElement("s");
            strikeThroughElement.appendChild(range.extractContents());
            range.deleteContents();
            range.insertNode(strikeThroughElement);

            let zeroWidthSpace = document.createTextNode("\u200B");
            range.setStartAfter(strikeThroughElement);
            range.setEndAfter(strikeThroughElement);
            range.insertNode(zeroWidthSpace);

            range.setStartAfter(zeroWidthSpace);
            range.setEndAfter(zeroWidthSpace);
            selection.removeAllRanges();
            selection.addRange(range);
        }
    });

    /**
     * event listener for text align (change)
     * @see getSelected()
     * @author Bart Nieman
     * Gets the value of the selected text align and sets the text align of the text area
     */
    textAlign.addEventListener("change", () => {
        let totalText = document.getElementById("textarea") as HTMLElement;
        console.log('textalign got clicked', textAlign.value);
        totalText.style.textAlign = textAlign.value;
    });

    imageButton.addEventListener("change", () => {
        let totalText = document.getElementById("imageButton") as HTMLInputElement;
        console.log('image got clicked');
        if (imageButton && imageButton.files && imageButton.files[0]) {
            console.log(imageButton.files[0]);
            createImageElementAndSave(URL.createObjectURL(imageButton.files[0]));
        }
    });


    submitButton.addEventListener("click", () => {
        let totalText = document.getElementById("textarea") as HTMLElement;
        console.log('submit got clicked');
        console.log('total text', totalText.innerHTML);
        return totalText.innerHTML;

    });


}


// function getSelected() {

//     const selection = window.getSelection();
//     if (selection && selection.toString().length > 0) {
//         return selection.toString().replaceAll('&nbsp', '');
//     }
//     else {
//         return null;
//     }
// }


function getSubmittedText() {

    let totalText = document.getElementById("textarea") as HTMLElement;
    console.log('total text', totalText.innerHTML);
    return totalText.innerHTML;
}


async function createImageElementAndSave(src: string) {
    let image = document.createElement("img") as HTMLImageElement;
    image.src = src;
    let totalText = document.getElementById("textarea") as HTMLElement;
    totalText.appendChild(image);

    try {
        let response = await fetch(image.src, {
            method: 'GET'
        });

        let blob = await response.blob();
        console.log('Image blob:', blob);

        let imageUpload = await fetch('http://localhost:4001/images', {
            method: 'POST',
            body: blob
        });

        let result = await imageUpload.json();
        console.log('Image upload result:', result.filePath);
        image.src = 'http://' + result.filePath;

    } catch (error) {
        console.error('Error fetching image:', error);
    }

    return image;
}






init();