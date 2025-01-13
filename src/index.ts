/**
* Adds eventListeners to left and right arrow and creates the carousel.
* @author Denny Ye
*/
function init(): void {
    const leftArrow: HTMLSpanElement = document.getElementById('left-arrow') as HTMLSpanElement
    const rightArrow: HTMLSpanElement = document.getElementById('right-arrow') as HTMLSpanElement
    if (!leftArrow || !rightArrow) {
        console.error("One or more elements are missing in the DOM")
    }

    leftArrow.addEventListener('click', () => { moveLeft() })
    rightArrow.addEventListener('click', () => { moveRight() })

    void createCarousel()
}
/**
* Interface for projects received from the database
* @author Denny Ye
*/
export interface Project {
    username: string
    createdAt: number
    description: string
    name: string
    frontImagePath: string
}

/**
* Creates the carousel slider.
* @author Denny Ye
*/
async function createCarousel(): Promise<void> {
    const amountOfProjects: number = 7
    const dummyProject: Project = {
        name: 'No project found!',
        description: 'consider creating your own project!',
        frontImagePath: 'https://placehold.co/700x350?text=:%27(',
        createdAt: 0,
        username: '',
    }
    const allProjects: Project[] = await getProjects(amountOfProjects)
    for (let index: number = 0; index < amountOfProjects; index++) {
        if (index >= allProjects.length) {
            createProject(dummyProject)
        }
        else {
            createProject(allProjects[index])
        }
    }
    showProjectInfo(amountOfProjects)
}

/**
* Shows the infobox of the project which is currently in the middle.
* @author Denny Ye
* @param amountOfProjects The amount of projects.
*/
function showProjectInfo(amountOfProjects: number): void {
    hideProjectInfo(amountOfProjects)
    const projects: HTMLCollection = document.getElementsByClassName('project')
    const infoBox: Element = projects[amountOfProjects / 2 - 0.5].getElementsByClassName('info-box')[0]
    infoBox.classList.add('show-info')
    projects[amountOfProjects / 2 - 0.5].classList.add('active')
}

/**
* Hides all infoboxes currently displayed.
* @author Denny Ye
* @param amountOfProjects The amount of projects.
*/
function hideProjectInfo(amountOfProjects: number): void {
    const projects: HTMLCollection = document.getElementsByClassName('project')
    for (let index: number = 0; index < amountOfProjects; index++) {
        const infoBox: Element = projects[index].lastElementChild as Element
        if (infoBox.classList.contains('show-info') && projects[index].classList.contains('active')) {
            infoBox.classList.remove('show-info')
            projects[index].classList.remove('active')
        }

    }
}

/**
* Creates all the elements inside a project.
* @author Denny Ye
* @param projectData all the data in a project.
*/
function createProject(projectData: Project): void {
    const project = document.createElement('section')
    project.classList.add('project')

    const image = document.createElement('img')
    image.src = projectData.frontImagePath
    image.alt = 'Project Image'
    image.className = 'project-image'

    const infoBox = document.createElement('section')
    infoBox.className = 'info-box'

    const title = document.createElement('p')
    title.className = 'project-title'
    title.textContent = projectData.name

    const content = document.createElement('p')
    content.textContent = projectData.description

    const link = document.createElement('a')
    link.href = `detailpage.html?username=${projectData.username}&createdAt=${projectData.createdAt}`
    link.className = 'project-link'
    structureProject(infoBox, title, content, image, project, link)
}

/**
*  Gets the projects from the backend.
* @author Denny Ye
* @param amountOfProjects 
* @returns 
*/
async function getProjects(amountOfProjects: number): Promise<Project[]> {
    const response: Response = await fetch(`http://localhost:4001/carousel?amount=${amountOfProjects}`, { method: 'GET' })
    return await response.json() as Project[]
}

/**
* Structures the project HTMLElement.
* @author Denny Ye
* @param infoBox The infobox of the project.
* @param title The title of the project.
* @param content The description of the project.
* @param image The thumbnail of the project.
* @param project The parent element containing all the previous elements.
* @param link The link to the detailpage of the project.
*/
function structureProject(infoBox: HTMLElement, title: HTMLParagraphElement, content: HTMLParagraphElement, image: HTMLImageElement, project: HTMLElement, link: HTMLAnchorElement): void {
    infoBox.appendChild(title)
    infoBox.appendChild(content)
    project.appendChild(image)
    project.appendChild(infoBox)
    link.appendChild(project)
    showProject(link)
}

/**
* Appends the given project to the HTMLElement with the ID: 'projects'.
* @author Denny Ye
* @param link The given project.
*/
function showProject(link: HTMLElement): void {
    const projectContainer: HTMLElement = document.getElementById('projects') as HTMLElement
    projectContainer.appendChild(link)
}

/**
* Deletes everything in the HTMLElement with the ID: 'projects' and adds the given projects to HTMLElement with the ID: 'projects'.
* @author Denny Ye
* @param projects The given projects.
*/
function showProjects(projects: HTMLElement[]): void {
    const projectContainer: HTMLElement = document.getElementById('projects') as HTMLElement
    projectContainer.innerHTML = ''
    projects.forEach((project) => {
        projectContainer.innerHTML += project.outerHTML
    })
}

/** 
* Moves right when right arrow has has been clicked.
* @author Denny Ye
*/
function moveRight(): void {
    const projects: HTMLElement[] = Array.from(document.getElementsByClassName('project-link')) as HTMLElement[]
    const movedProject: HTMLElement = projects.shift() as HTMLElement
    projects.push(movedProject)
    showProjects(projects)
    showProjectInfo(projects.length)

}

/** 
* Moves left when left arrow has has been clicked.
* @author Denny Ye
*/
function moveLeft(): void {
    const projects: HTMLElement[] = Array.from(document.getElementsByClassName('project-link')) as HTMLElement[]
    const movedProject: HTMLElement = projects.pop() as HTMLElement
    projects.unshift(movedProject)
    showProjects(projects)
    showProjectInfo(projects.length)
}

init()