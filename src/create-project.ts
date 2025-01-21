import { createTag, setAutocomplete } from "./tags.js";
import { postImage } from "./utils.js";

function init(): void {
  const createForm = document.getElementById("create-form") as HTMLFormElement
  (document.getElementById("submit-button") as HTMLButtonElement).addEventListener("click", () => {void submitForm(createForm)})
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

async function submitForm(form: HTMLFormElement): Promise<void> {
  const formData = new FormData(form);
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const goal = +(formData.get("goal") as string);
  const deadline = Math.floor(
    new Date(formData.get("deadline") as string).getTime() / 1000
  );
  const tags = formData.getAll("tags") as string[]
  const frontImage = formData.get("frontImage") as File;
  const createdAt = await createProject(
    name,
    description,
    goal,
    deadline,
    tags,
    frontImage
  );
  console.log(createdAt);
  window.location.href = `/html/edit-project?createdAt=${createdAt}`;
}

async function createProject(
  name: string,
  description: string,
  goal: number,
  deadline: number,
  tags: string[],
  frontImage: File
): Promise<number> {
  const frontImagePath = await postImage(frontImage);

  const response = await fetch(`http://localhost:4001/projects`, {
    method: "POST",
    headers: { "content-type": "application/json;charset=UTF-8", "Authorization": localStorage.getItem("authToken") as string },
    body: JSON.stringify({
      name: name,
      description: description,
      goal: goal,
      deadline: deadline,
      tags: tags,
      frontImagePath: frontImagePath,
    }),
  });

  const createdAt: number = (await response.json()) as number;

  return createdAt;
}

init();
