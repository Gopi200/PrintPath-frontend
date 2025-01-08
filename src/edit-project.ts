function init(): void {
  const project = new Project();
  (document.getElementById("create-form") as HTMLFormElement).addEventListener(
    "submit",
    function (event) {
      event.preventDefault();
      void project.submitForm(this);
    }
  );
}

class Project {
  existingProject: FormData;

  public constructor() {

    this.existingProject = new FormData(
      document.getElementById("create-form") as HTMLFormElement
    );
  }

  public async submitForm(form: HTMLFormElement): Promise<void> {
    const formData = new FormData(form);
    if (formData !== this.existingProject) {
      const name = formData.get("name") as string;
      const description = formData.get("description") as string;
      const goal = +(formData.get("goal") as string);
      const deadline = Math.floor(
        new Date(formData.get("deadline") as string).getTime() / 1000
      );
      const frontImage = formData.get("frontImage") as File;
      const createdAt = await createProject(
        name,
        description,
        goal,
        deadline,
        frontImage
      );
      console.log(createdAt);
      window.location.href = `/html/edit-project?createdAt=${createdAt}`;
    }
  }
}

async function getProject() {
  //fetch from owned
  //load into form
  //Test for creator, if not creator then redirect to error page
}

async function createProject(
  name: string,
  description: string,
  goal: number,
  deadline: number,
  frontImage: File
): Promise<number> {
  const frontImagePath = await postImage(frontImage);

  const response = await fetch(`http://127.0.0.1:4001/projects`, {
    method: "POST",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      name: name,
      description: description,
      goal: goal,
      deadline: deadline,
      frontImagePath: frontImagePath,
    }),
  });

  const createdAt: number = (await response.json()) as number;

  return createdAt;
}

async function postImage(image: File): Promise<string> {
  const response = await fetch("http://127.0.0.1:4001/images", {
    method: "POST",
    body: image,
  });

  return (await response.json()) as string;
}

init();