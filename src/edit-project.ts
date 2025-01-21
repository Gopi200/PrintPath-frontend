import { RedirectError } from "./error.js";
import { postImage, formEquals } from "./utils.js";
import { createTag, setAutocomplete } from "./tags.js";

/**
 * Interface for all project management data as received from the backend
 * @author Robin Walthuis
 */
export interface ProjectManageData {
  goal: string;
  name: string;
  deadline: number;
  description: string;
  frontImagePath: string;
  projectPublic: boolean;
  tags: string[] | null
}

function init(): void {
  const editForm = document.getElementById("edit-form") as HTMLFormElement
  const project = new Project();
  (document.getElementById("submit-button") as HTMLButtonElement).addEventListener("click", () => {void project.submitForm(editForm);})
  void setAutocomplete();
  (document.getElementById("tags-search-input") as HTMLInputElement).addEventListener("keypress", function (event) {
    tagSubmitListener(event, this)
  })
}

function tagSubmitListener(event: KeyboardEvent, tagsSearchInput: HTMLInputElement): void {
  if (event.key === "Enter") {
    event.preventDefault()
    createTag(tagsSearchInput.value)
    tagsSearchInput.value = ""
  }
}

class Project {
  createdAt: number;
  existingProject!: FormData;
  frontImagePath!: string;
  tags!: string[]

  public constructor() {
    const createdAt = new URLSearchParams(window.location.search).get("createdAt")
    if (createdAt) {
      this.createdAt = +createdAt
    } else {
      RedirectError("404", "Not found")
      throw new Error("404 not found")
    }
    void this.loadPrefillData()
  }

  async loadPrefillData():Promise<void> {
    const projectData = await getProject(this.createdAt);
    if (projectData) {
      (document.getElementById("name-input") as HTMLInputElement).value = projectData.name;
      (document.getElementById("description-input") as HTMLInputElement).value = projectData.description;
      (document.getElementById("goal-input") as HTMLInputElement).value = projectData.goal;
      (document.getElementById("deadline-input") as HTMLInputElement).value = new Date(projectData.deadline * 1000).toISOString().slice(0, 10);
      if (projectData.tags) {
        this.tags = projectData.tags
        this.tags.forEach((tag) => {createTag(tag)})
      }
      if (!projectData.projectPublic) {
        console.log(projectData.projectPublic)
        const publicButton = document.getElementById("public-button") as HTMLButtonElement
        publicButton.innerText = "Private"
        publicButton.addEventListener("click", () => {
          void this.publicButtonHandler()
        })
      }
      this.frontImagePath = projectData.frontImagePath
    }
    this.existingProject = new FormData(
      document.getElementById("edit-form") as HTMLFormElement
    );
  }

  public async submitForm(form: HTMLFormElement): Promise<void> {
    const formData = new FormData(form);
    let frontImagePath = ""
    const frontImage = formData.get("frontImage") as File;
    if (frontImage.size !== 0) {
      frontImagePath = await postImage(frontImage);
    } else {
      frontImagePath = this.frontImagePath
    }

    const tags = formData.getAll("tags") as string[]

    if (frontImagePath !== this.frontImagePath || !formEquals(this.existingProject, formData) || tags !== this.tags) {
      const name = formData.get("name") as string;
      const description = formData.get("description") as string;
      const goal = +(formData.get("goal") as string);
      const deadline = Math.floor(
        new Date(formData.get("deadline") as string).getTime() / 1000
      );
      void editProject(
        name,
        description,
        goal,
        deadline,
        frontImagePath,
        tags
      );
    }
  }

  public async publicButtonHandler(): Promise<void> {
    const confirmation = confirm("Are you sure you want to set this project to public? A project can no longer be edited when it becomes public.")
    if (confirmation) {
      await updatePublic(this.createdAt, true)
    }
  }
}

async function getProject(createdAt: number): Promise<ProjectManageData | undefined> {

  const response = await fetch(`http://localhost:4001/projects/manage/${createdAt}`, {
    method: "GET",
    headers: { "content-type": "application/json;charset=UTF-8", "Authorization": localStorage.getItem("authToken") as string }
  });

  if (response.status === 401 || response.status === 403) {RedirectError(response.status.toString(), response.statusText)}

  return await response.json() as ProjectManageData
}

async function updatePublic(createdAt: number, projectPublic: boolean): Promise<void> {

  const response = await fetch(`http://localhost:4001/projects/manage/${createdAt}`, {
    method: "PATCH",
    headers: { "content-type": "application/json;charset=UTF-8", "Authorization": localStorage.getItem("authToken") as string },
    body: JSON.stringify({public: projectPublic})
  });

  if (response.status === 401 || response.status === 403) {RedirectError(response.status.toString(), response.statusText)}
}

async function editProject(
  name: string,
  description: string,
  goal: number,
  deadline: number,
  frontImagePath: string,
  tags: string[]
): Promise<void> {
  const response = await fetch(`http://localhost:4001/projects`, {
    method: "PUT",
    headers: { "content-type": "application/json;charset=UTF-8", "Authorization": localStorage.getItem("authToken") as string },
    body: JSON.stringify({
      name: name,
      description: description,
      goal: goal,
      deadline: deadline,
      frontImagePath: frontImagePath,
      createdAt: new URLSearchParams(window.location.search).get("createdAt"),
      tags: tags
    }),
  });

  if (response.status !== 200) {
    RedirectError(response.status.toString(), response.statusText)
  }
}

init();
