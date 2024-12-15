export interface Projects {
    username:string;
    createdAt:number;
    description:string;
    name:string;
    frontImagePath:string;
}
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

    void createCarousel();
};

/** 
* Creates the carousel slider.
*/
async function createCarousel(): Promise<void> {
    const amountOfProjects: number = 7;
    const dummyProject:Projects = {
        name: 'No project found!',
        description: 'consider creating your own project!',
        frontImagePath: 'https://placehold.co/700x350?text=:%27(',
        createdAt: 0,
        username: '',
    }
    const allProjects:Projects[] = await getProjects(amountOfProjects);
    for (let index: number = 0; index < amountOfProjects; index++) {
        if (index >= allProjects.length) {
            createProject(dummyProject);
        }
        else {
            createProject(allProjects[index]);
        }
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
    const infoBox:Element = projects[3].lastElementChild as Element;
    infoBox.className += ' show-info';
    projects[3].className += ' active';
}


/**
 * Hides all infoboxes currently displayed.
 * @param amountOfProjects The amount of projects.
 */
function hideProjectInfo(amountOfProjects:number): void {
    const projects:HTMLCollection = document.getElementsByClassName('project');
    for (let index: number = 0; index < amountOfProjects; index++) {
        const infoBox:Element = projects[index].lastElementChild as Element;
        if (infoBox.classList.contains('show-info') && projects[index].classList.contains('active')) {
            infoBox.classList.remove('show-info');
            projects[index].classList.remove('active');
        }

    }
}
/**
 * Creates all the elements inside a project.
 * @param projectData all the data in a project.
 */
function createProject(projectData:Projects): void {
    const project = document.createElement('section');
    project.classList.add('project')

    const image = document.createElement('img');
    image.src = projectData.frontImagePath;
    image.alt = 'Project Image';
    image.className = 'project-image'

    const infoBox = document.createElement('section');
    infoBox.className = 'info-box';

    const title = document.createElement('p');
    title.className = 'project-title';
    title.textContent = projectData.name;

    const content = document.createElement('p');
    content.textContent = projectData.description;

    const link = document.createElement('a');
    link.href = `detailpage.html?username=${projectData.username}&createdAt=${projectData.createdAt}`;
    link.className = 'project-link';
    structureProject(infoBox, title, content, image, project, link);
}

async function getProjects(amountOfProjects:number): Promise<Projects[]> {
    const response:Response = await fetch(`http://localhost:4001/carousel?amount=${amountOfProjects}`, {method:'GET'});
    // await response.json();
    return await response.json() as Projects[];
    // console.log(await response.json());
}


/**
 * Structures the project HTMLElement.
 * @param infoBox The infobox of the project.
 * @param title The title of the project.
 * @param content The description of the project.
 * @param image The thumbnail of the project.
 * @param project The parent element containing all the previous elements.
 * @param link The link to the detailpage of the project.
 */
function structureProject(infoBox: HTMLElement, title: HTMLParagraphElement, content: HTMLParagraphElement, image: HTMLImageElement, project: HTMLElement, link:HTMLAnchorElement): void {
    infoBox.appendChild(title);
    infoBox.appendChild(content);
    project.appendChild(image);
    project.appendChild(infoBox);
    link.appendChild(project);
    showProject(link);
}
/**
 * Appends the given project to the HTMLElement with the ID: 'projects'.
 * @param link The given project.
 */
function showProject(link: HTMLElement): void {
    const projectContainer: HTMLElement = document.getElementById('projects') as HTMLElement;
    projectContainer.appendChild(link);
}
/**
 * Deletes everything in the HTMLElement with the ID: 'projects' and adds the given projects to HTMLElement with the ID: 'projects'.
 * @param projects The given projects.
 */
function showProjects(projects: HTMLElement[]): void {
    const projectContainer: HTMLElement = document.getElementById('projects') as HTMLElement;
    projectContainer.innerHTML = '';
    projects.forEach((project) => {
        projectContainer.innerHTML += project.outerHTML;
    });
}

/** 
* Moves left when left arrow has has been clicked.
*/
function moveLeft(): void {
    const projects: HTMLElement[] = Array.from(document.getElementsByClassName('project-link')) as HTMLElement[];
    const movedProject: HTMLElement = projects.shift() as HTMLElement
    projects.push(movedProject);
    showProjects(projects);
    showProjectInfo(projects.length);
    const projectsContainer = document.getElementById("projects") as HTMLElement;
    projectsContainer.classList.add('slide-left');

};

/** 
 * Moves right when right arrow has has been clicked.
 */
function moveRight(): void {
    const projects: HTMLElement[] = Array.from(document.getElementsByClassName('project-link')) as HTMLElement[];
    const movedProject: HTMLElement = projects.pop() as HTMLElement;
    projects.unshift(movedProject);
    showProjects(projects);
    showProjectInfo(projects.length);
    const projectsContainer = document.getElementById("projects") as HTMLElement;
    projectsContainer.classList.add('slide-right')
};

init();

