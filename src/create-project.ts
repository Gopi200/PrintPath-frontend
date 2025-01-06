function init(): void {
  (document.getElementById("create-form") as HTMLFormElement).addEventListener(
    "submit",
    function (event) {
      event.preventDefault();
      const formData = new FormData(this);
      const name = formData.get("name") as string;
      const description = formData.get("description") as string;
      const goal = +(formData.get("goal") as string);
      const deadline = Math.floor(
        new Date(formData.get("deadline") as string).getTime() / 1000
      );
      const frontImage = formData.get("frontImage") as File;
      console.log(name);
      console.log(description);
      console.log(goal);
      console.log(deadline);
      console.log(frontImage);
      void createProject(name, description, goal, deadline, frontImage);
    }
  );
}

async function createProject(
  name: string,
  description: string,
  goal: number,
  deadline: number,
  frontImage: File
): Promise<void> {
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

  const createdAt:number = await response.json() as number;

  console.log(createdAt)
}

async function postImage(image: File): Promise<string> {
  const response = await fetch("http://127.0.0.1:4001/images", {
    method: "POST",
    body: image,
  });

  return (await response.json()) as string;
}

init();
