import { RedirectError } from "./error.js";
import { timeDifference } from "./utils.js";

enum ProjectStatus {
  Private = "Private",
  Live = "Live",
  Finished = "Finished",
  Suspended = "Suspended",
}

interface ProjectData {
  createdAt: number;
  status: ProjectStatus;
  raised: number;
  name: string;
  frontImagePath: string | null;
  email: string;
  username: string;
  profilePicturePath: string;
  backers: number;
  tiers: number;
  deadline: number;
  description: string;
}

function init() {
  addSearchListeners();
  new Projects().loadProjects();
  document
    .getElementById("filterDropdownButton")
    ?.addEventListener("click", () => {
      document
        .getElementById("filterDropdownContent")
        ?.classList.toggle("active");
    });
  setAutocomplete();
}

async function setAutocomplete() {
  const tags: Array<{ name: string }> | void = await getTags();
  if (tags) {
    autocomplete(tags);
  }
}

function addSearchListeners() {
  const searchArea = document.getElementById("searchArea") as HTMLFormElement;
  document
    .getElementById("searchBar")
    ?.addEventListener("keypress", (event) => {
      if (event.key === "Enter") {
        searchArea.submit();
      }
    });

  document
    .getElementById("searchButton")
    ?.addEventListener("click", (event) => {
      searchArea.submit();
    });
}

function createTag(content: string): HTMLInputElement {
  let tag = Object.assign(document.createElement("input"), {
    type: "text",
    name: "tags",
    className: "tag",
    readOnly: true,
    value: content,
  });
  tag.addEventListener("click", () => {
    tag.parentElement?.removeChild(tag);
  });

  tag.style.width = (content.length + 1).toString() + "ch";
  return tag;
}

class Projects {
  name: string;
  username: string;
  tags: string[];
  finished: boolean;
  page: number;

  constructor() {
    let urlSearchParams = new URLSearchParams(window.location.search);
    this.name = urlSearchParams.get("projectName") ?? "";
    this.username = urlSearchParams.get("username") ?? "";
    this.tags = urlSearchParams.getAll("tags");
    this.finished = urlSearchParams.get("finished") === "on";
    this.page = +(urlSearchParams.get("page") ?? "0");
    (document.getElementById("searchBar") as HTMLInputElement).value =
      this.name;
    (document.getElementById("usernameSearch") as HTMLInputElement).value =
      this.username;
    (document.getElementById("finishedCheckBox") as HTMLInputElement).checked =
      this.finished;
    this.tags.forEach((tag) => {
      document
        .getElementById("tagsSearch")
        ?.insertBefore(
          createTag(tag),
          document.getElementById("tagsSearchInput")
        );
    });
  }

  public async loadProjects() {
    const projects = await this.getProjects();
    console.log(projects);
    if (projects) {
      projects.projectData.forEach((project) => {
        this.createProjectCard(project);
      });
      this.loadPages(Math.ceil(projects.projectAmount / 60));
    }
  }

  private createProjectCard(projectData: ProjectData) {
    const projectCard = Object.assign(document.createElement("a"), {
      className: "projectCard",
      href: `detailpage.html?User_email=${projectData.email}&createdAt=${projectData.createdAt}`,
    });
    projectCard.appendChild(createProjectStatus(projectData));
    projectCard.appendChild(
      Object.assign(document.createElement("h2"), {
        innerText: projectData.name,
        className: "projectName",
      })
    );
    projectCard.appendChild(createFrontImage(projectData));
    projectCard.appendChild(createProjectStatistics(projectData));
    projectCard.appendChild(
      Object.assign(document.createElement("p"), {
        innerText: projectData.description,
        className: "projectDescription",
      })
    );

    document.getElementById("projectSection")?.appendChild(projectCard);
  }

  private loadPages(totalPages: number) {
    const pageSection = document.getElementById("pageSection") as HTMLElement;

    this.createRelativePageButton(pageSection, 0, "↞", totalPages)

    this.createRelativePageButton(pageSection, this.page-1, "◄", totalPages);

    this.createGapButton(pageSection, totalPages)

    this.createRelativePageButton(pageSection, this.page+1, "►", totalPages);

    this.createRelativePageButton(pageSection, totalPages-1, "↠", totalPages)
  }

  private createRelativePageButton(
    pageSection: HTMLElement,
    page: number,
    symbol: string,
    totalPages: number
  ) {
    const relativeButton = Object.assign(document.createElement("button"), {
      innerHTML: symbol,
    });
    if (page >= 0 && page < totalPages && page != this.page) {
      const urlSearchParams = new URLSearchParams(window.location.search);
      urlSearchParams.set("page", page.toString());
      const relativeLink = Object.assign(document.createElement("a"), {
        href: "?" + urlSearchParams.toString(),
      });
      relativeLink.appendChild(relativeButton);
      pageSection.appendChild(relativeLink);
    } else {
      relativeButton.disabled = true;
      pageSection.appendChild(relativeButton);
    }
  }

  private createGapButton(pageSection: HTMLElement, totalPages: number) {
    const relativeButton = Object.assign(document.createElement("button"), {
      innerHTML: this.page,
    });
    if (totalPages !== 0) {
      const urlSearchParams = new URLSearchParams(window.location.search)
      relativeButton.addEventListener("click", () => {
        let page = prompt(`Which page to go to? 0-${totalPages-1}`)
        if (page && !Number.isNaN(+page)) {
          urlSearchParams.set("page",  page)
          window.location.search = "?" + urlSearchParams
        }
      })
    } else {
      relativeButton.disabled = true;
    }
    pageSection.appendChild(relativeButton);
  }

  async getProjects(): Promise<{
    projectAmount: number;
    projectData: ProjectData[];
  } | void> {
    let response = await fetch(
      encodeURI(
        `http://127.0.0.1:4001/projects?offset=${this.page * 60}&name=${
          this.name
        }&username=${this.username}&finished=${
          this.finished
        }&tags=${JSON.stringify(this.tags)}`
      ),
      { method: "GET" }
    );
    if (response.status === 200) {
      return await response.json();
    }
  }
}

function createFrontImage(projectData: ProjectData) {
  const frontImageWrapper = Object.assign(document.createElement("section"), {className: "frontImageWrapper"})
  const frontImage = Object.assign(document.createElement("img"), {
    className: "frontImage",
  });
  if (projectData.frontImagePath !== null) {
    frontImage.src = projectData.frontImagePath;
  }
  frontImageWrapper.appendChild(frontImage)
  return frontImageWrapper;
}

function createProjectStatus(projectData: ProjectData) {
  const projectStatus = Object.assign(document.createElement("section"), {
    className: "projectStatusSection",
  });
  projectStatus.appendChild(
    Object.assign(document.createElement("p"), {
      innerText: projectData.status,
      className: "projectStatus",
    })
  );
  projectStatus.appendChild(
    Object.assign(document.createElement("p"), {
      innerText: "€" + projectData.raised.toFixed(2) + " raised",
      className: "projectProgress",
    })
  );
  return projectStatus;
}

function createProjectStatistics(projectData: ProjectData) {
  const projectStatistics = Object.assign(document.createElement("section"), {
    className: "projectStatistics",
  });
  const creatorSection = Object.assign(document.createElement("section"), {
    className: "creatorSection",
  });
  const creatorLink = Object.assign(document.createElement("a"), {
    className: "creatorLink",
    href: "",
  }); //TODONTS Fix link
  creatorLink.append(
    Object.assign(document.createElement("img"), {
      src: projectData.profilePicturePath,
      className: "creatorProfile",
    }),
    document.createTextNode(projectData.username)
  );
  creatorSection.appendChild(creatorLink);
  projectStatistics.appendChild(creatorSection);
  projectStatistics.appendChild(
    Object.assign(document.createElement("p"), {
      innerText: projectData.backers.toString() + " Backers",
      className: "projectBackers",
    })
  );
  projectStatistics.appendChild(
    Object.assign(document.createElement("p"), {
      innerText: projectData.tiers.toString() + " Tiers",
      className: "projectTiers",
    })
  );
  projectStatistics.appendChild(
    Object.assign(document.createElement("p"), {
      innerText:
        timeDifference(Date.now(), projectData.deadline * 1000) + " left",
      className: "projectDeadline",
    })
  );
  return projectStatistics;
}

function autocomplete(tags: Array<{ name: string }>) {
  console.log(tags);
  const tagsSearchInput = document.getElementById(
    "tagsSearchInput"
  ) as HTMLSpanElement;
  const autocompleteSection =
    tagsSearchInput.parentElement?.parentElement?.getElementsByClassName(
      "autocompleteSection"
    )[0] as HTMLElement;
  tags.forEach((tag) => {
    autocompleteSection.appendChild(
      createAutocompleteItem(tag.name, autocompleteSection, tagsSearchInput)
    );
  });
  tagsSearchInput.addEventListener("input", () => {
    setAutocompleteOptions(autocompleteSection, tagsSearchInput);
  });
}

function createAutocompleteItem(
  tag: string,
  autocompleteSection: HTMLElement,
  tagsSearchInput: HTMLSpanElement
) {
  const autocompleteItem = Object.assign(document.createElement("section"), {
    innerHTML: tag,
  });
  autocompleteItem.addEventListener("click", () => {
    tagsSearchInput.parentElement?.insertBefore(
      createTag(autocompleteItem.innerHTML),
      tagsSearchInput
    );
    tagsSearchInput.innerText = "";
    setAutocompleteOptions(autocompleteSection, tagsSearchInput);
  });
  return autocompleteItem;
}

function setAutocompleteOptions(
  autocompleteSection: HTMLElement,
  tagsSearchInput: HTMLSpanElement
) {
  Array.from(autocompleteSection.children).forEach((element) => {
    if (
      element.innerHTML.startsWith(
        tagsSearchInput.innerText.replace("\n", "")
      ) &&
      tagsSearchInput.innerText.replace("\n", "")
    ) {
      element.classList.add("Active");
    } else {
      element.classList.remove("Active");
    }
  });
}

async function getTags(): Promise<Array<{ name: string }> | void> {
  let response = await fetch("http://127.0.0.1:4001/projects/tags", {
    method: "GET",
  });
  if (response.status === 200) {
    return await response.json();
  } else {
    RedirectError(response.status.toString(), response.statusText);
  }
}

init();
