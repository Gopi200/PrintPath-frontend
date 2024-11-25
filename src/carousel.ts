/**
 * adds eventListeners to left and right arrow and creates the carousel.
 */
function init(): void {
    const leftArrow: HTMLInputElement = document.getElementById('left-arrow') as HTMLInputElement;
    const rightArrow: HTMLInputElement = document.getElementById('right-arrow') as HTMLInputElement;
    if (!leftArrow || !rightArrow) {
        console.error("One or more elements are missing in the DOM");
    }

    leftArrow.addEventListener('click', () => { moveLeft(); });
    rightArrow.addEventListener('click', () => { moveRight(); });
    // imageContainer.addEventListener('transitionend', () => handleTransitionEnd());

    createCarousel();
};

/** 
* Creates the carousel slider.
*/
function createCarousel(): void {
    const amountOfProjects:number = 7;
    for (let index: number = 0; index < amountOfProjects; index++) {
        createProject(index);
    }
    showProjectInfo(amountOfProjects);
}
/**
 * Shows the infobox of the project which is currently in the middle.
 * @param amountOfProjects The amount of projects.
 */
function showProjectInfo(amountOfProjects:number): void {
    hideProjectInfo(amountOfProjects);
    const projects:HTMLCollection = document.getElementsByClassName('project');
    const infoBox:Element = projects[Math.floor(amountOfProjects / 2)].lastElementChild as Element;
    infoBox.className += ' show-info';
}

/**
 * Hides all infoboxes currently displayed.
 * @param amountOfProjects The amount of projects.
 */
function hideProjectInfo(amountOfProjects:number): void {
    const projects:HTMLCollection = document.getElementsByClassName('project');
    for (let index: number = 0; index < amountOfProjects; index++) {
        const infoBox:Element = projects[index].lastElementChild as Element;
        if (infoBox.classList.contains('show-info')) {
            infoBox.classList.remove('show-info');
        }        
    }
}
/**
 * Creates all the elements inside a project.
 * @param index TODO: remove index.
 */
function createProject(index: number): void {
    const project = document.createElement('section');
    project.className = 'project';

    const image = document.createElement('img');
    image.src = `https://placehold.co/700x350?text=Project%20${index}`;
    image.alt = 'Project Image';
    image.className = 'project-image'

    const infoBox = document.createElement('section');
    infoBox.className = 'info-box';

    const title = document.createElement('p');
    title.className = 'project-title';
    title.textContent = 'title';

    const content = document.createElement('p');
    content.textContent = 'In this llanfairpwllgwyngyllgogogoch, you can move multiple positioned elements around, associating them with different anchors. This example demonstrates how an anchor can be associated with multiple positioned elements, but an anchor-positioned element can only be associated with a single anchor at a time, the anchor defined by the anchor-position property.';

    structureProject(infoBox, title, content, image, project);

}
/**
 * Structures the project HTMLElement.
 * @param infoBox The infobox of the project.
 * @param title The title of the project.
 * @param content The description of the project.
 * @param image The thumbnail of the project.
 * @param project The parent element containing all the previous elements.
 */
function structureProject(infoBox: HTMLElement, title: HTMLParagraphElement, content: HTMLParagraphElement, image: HTMLImageElement, project: HTMLElement): void {
    infoBox.appendChild(title);
    infoBox.appendChild(content);
    project.appendChild(image);
    project.appendChild(infoBox);
    showProject(project);
}
/**
 * Appends the given project to the HTMLElement with the ID: 'projects'.
 * @param project The given project.
 */
function showProject(project: HTMLElement): void {
    const projectContainer:HTMLElement = document.getElementById('projects') as HTMLElement;
    projectContainer.appendChild(project);
}
/**
 * Deletes everything in the HTMLElement with the ID: 'projects' and adds the given projects to HTMLElement with the ID: 'projects'.
 * @param projects The given projects.
 */
function showProjects(projects:HTMLElement[]): void {
    const projectContainer:HTMLElement = document.getElementById('projects') as HTMLElement;
    projectContainer.innerHTML = '';
    projects.forEach((project) => { 
        projectContainer.innerHTML += project.outerHTML;
    });
}

/** 
* Moves left when left arrow has has been clicked.
*/
function moveLeft(): void {
    const projects:HTMLElement[] = Array.from(document.getElementsByClassName('project')) as HTMLElement[];
    const movedProject:HTMLElement = projects.shift() as HTMLElement;
    projects.push(movedProject);
    showProjects(projects);
    showProjectInfo(projects.length);
    moveLeftAnimation(projects.length);
};

function moveLeftAnimation(amountOfProjects:number): void {
    const projects:HTMLElement = document.getElementById('projects') as HTMLElement;
    for (let index:number = 0; index < amountOfProjects; index++) {
        const project:HTMLElement = projects.children.item(index) as HTMLElement;
        // project.className += ' move-left';
        console.log(project);
        // project.animate([            
        //     { transform: 'translateX(700px)' },
        //     { transform: 'translateX(0)' },
        //     { duration: 1000}
        // ])
        project.style.animation = 'slide-in 1s ease-in-out';
    }
}
/** 
 * Moves right when right arrow has has been clicked.
 */
function moveRight(): void {
    const projects:HTMLElement[] = Array.from(document.getElementsByClassName('project')) as HTMLElement[];
    const movedProject:HTMLElement = projects.pop() as HTMLElement;
    projects.unshift(movedProject);
    showProjects(projects);
    showProjectInfo(projects.length);
};

init();
