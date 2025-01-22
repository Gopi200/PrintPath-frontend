import { RedirectError } from "./error.js";
import { timeDifference } from "./utils.js";

/**
 * An interface of the project data as received from the backend
 * @author Robin Walthuis
 */
interface ProjectData {
  createdAt: number;
  raised: number;
  name: string;
  frontImagePath: string | null;
  username: string;
  profilePicturePath: string;
  backers: number;
  tiers: number;
  deadline: number;
  description: string;
}

/**
 * Adds event listeners to search options, sets tag autocomplete options,
 * loads projects that comply with the filters and adds a toggle to the filter dropdown
 * @author Robin Walthuis
 */
async function init(): Promise<void> {
  addSearchListeners();
  await setAutocomplete();
  void new Projects().loadProjects();
  addDropdownToggle();
}

/**
 * Adds an event listener that toggles the visibility of the filter dropdown
 * @author Robin Walthuis
 */
function addDropdownToggle(): void {
  document
    .getElementById("filter-dropdown-button")
    ?.addEventListener("click", () => {
      document
        .getElementById("filter-dropdown-content")
        ?.classList.toggle("active");
    });
}

/**
 * Gets tags from backend and sets autocomplete options
 * @author Robin Walthuis
 */
async function setAutocomplete(): Promise<void> {
  const tags: Array<{ name: string }> | undefined = await getTags();
  if (tags) {
    autocomplete(tags);
  }
}

/**
 * Adds event listeners that submit the search form
 * @author Robin Walthuis
 */
function addSearchListeners(): void {
  const searchArea = document.getElementById("search-area") as HTMLFormElement;
  document
    .getElementById("search-bar")
    ?.addEventListener("keypress", (event) => {
      if (event.key === "Enter") {
        searchArea.submit();
      }
    });

  document.getElementById("search-button")?.addEventListener("click", () => {
    searchArea.submit();
  });
}

/**
 * Creates an input used to filter for tags
 * @author Robin Walthuis
 * @param content The name of the tag
 * @returns The input with the tag content as value
 */
function createTag(content: string): HTMLInputElement {
  const tag = Object.assign(document.createElement("input"), {
    type: "text",
    name: "tags",
    className: "tag",
    readOnly: true,
    value: content,
  });
  const autocompleteSection = document.getElementById(
    "autocomplete-section"
  ) as HTMLElement;
  autocompleteSection.removeChild(
    document.getElementById(`autocomplete-tag-${content}`) as HTMLElement
  );

  tag.addEventListener("click", () => {
    tag.parentElement?.removeChild(tag);
    autocompleteSection.appendChild(
      createAutocompleteItem(
        content,
        autocompleteSection,
        document.getElementById("tags-search-input") as HTMLInputElement
      )
    );
  });

  tag.style.width = (content.length + 1).toString() + "ch";
  return tag;
}

/**
 * The class used to load in project cards
 * @author Robin Walthuis
 */
class Projects {
  name!: string;
  username!: string;
  tags!: string[];
  finished!: boolean;
  page!: number;

  /**
   * Sets search options in the HTML to the search options in the search parameters and creates an object of the project class
   * @author Robin Walthuis
   */
  constructor() {
    this.setSearchValues();
  }

  /**
   * Gets the search parameters and sets the search options to them
   * @author Robin Walthuis
   */
  private setSearchValues(): void {
    const urlSearchParams = new URLSearchParams(window.location.search);
    this.name = urlSearchParams.get("projectName") ?? "";
    this.username = urlSearchParams.get("username") ?? "";
    this.tags = urlSearchParams.getAll("tags");
    this.finished = urlSearchParams.get("finished") === "on";
    this.page = +(urlSearchParams.get("page") ?? "0");
    (document.getElementById("search-bar") as HTMLInputElement).value =
      this.name;
    (document.getElementById("username-search") as HTMLInputElement).value =
      this.username;
    (document.getElementById("finished-checkbox") as HTMLInputElement).checked =
      this.finished;
    this.tags.forEach((tag) => {
      document
        .getElementById("tags-search")
        ?.insertBefore(
          createTag(tag),
          document.getElementById("tags-search-input")
        );
    });
  }

  /**
   * Gets projects from the backend and loads them onto the page
   * @author Robin Walthuis
   */
  public async loadProjects(): Promise<void> {
    const projects = await this.getProjects();
    const projectSection = document.getElementById(
      "project-section"
    ) as HTMLElement;
    if (projects) {
      projects.projectData.forEach((project) => {
        projectSection.appendChild(this.createProjectCard(project));
      });
      this.loadPages(Math.ceil(projects.projectAmount / 60));
    }
  }

  /**
   * Creates a project card
   * @author Robin Walthuis
   * @param projectData The data of the project card
   * @returns A project card element
   */
  private createProjectCard(projectData: ProjectData): HTMLAnchorElement {
    const projectCard = Object.assign(document.createElement("a"), {
      className: "project-card",
      href: `detailpage.html?username=${projectData.username}&createdAt=${projectData.createdAt}`,
    });
    projectCard.appendChild(this.createProjectStatus(projectData.raised));
    projectCard.appendChild(
      Object.assign(document.createElement("h2"), {
        innerText: projectData.name,
        className: "project-name",
      })
    );
    projectCard.appendChild(createFrontImage(projectData.frontImagePath));
    projectCard.appendChild(createProjectStatistics(projectData));
    projectCard.appendChild(
      Object.assign(document.createElement("p"), {
        innerText: projectData.description,
        className: "project-description",
      })
    );

    return projectCard;
  }

  /**
   * Adds pagination buttons to the page
   * @author Robin Walthuis
   * @param totalPages The amount of pages of projects that exist
   */
  private loadPages(totalPages: number): void {
    const pageSection = document.getElementById("page-section") as HTMLElement;

    this.createAbsolutePageButton(pageSection, 0, "↞", totalPages);

    this.createAbsolutePageButton(pageSection, this.page - 1, "◄", totalPages);

    this.createGapButton(pageSection, totalPages);

    this.createAbsolutePageButton(pageSection, this.page + 1, "►", totalPages);

    this.createAbsolutePageButton(pageSection, totalPages - 1, "↠", totalPages);
  }

  /**
   * Creates a page button that goes to a specific page
   * @author Robin Walthuis
   * @param pageSection The page section the button will be appended to
   * @param page The page number to redirect to
   * @param symbol The symbol displayed on the button
   * @param totalPages The total amount of pages
   */
  private createAbsolutePageButton(
    pageSection: HTMLElement,
    page: number,
    symbol: string,
    totalPages: number
  ): void {
    const relativeButton = Object.assign(document.createElement("button"), {
      innerHTML: symbol,
      className: "button",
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

  /**
   * Creates a button that opens a prompt where a user can specify which page to go to
   * @author Robin Walthuis
   * @param pageSection The section where the gap button will be appended
   * @param totalPages The total amount of pages
   */
  private createGapButton(pageSection: HTMLElement, totalPages: number): void {
    const relativeButton = Object.assign(document.createElement("button"), {
      innerHTML: this.page,
      className: "button",
    });
    if (totalPages > 1) {
      const urlSearchParams = new URLSearchParams(window.location.search);
      relativeButton.addEventListener("click", () => {
        const page = prompt(`Which page to go to? 0-${totalPages - 1}`);
        if (page && !Number.isNaN(+page)) {
          urlSearchParams.set("page", page);
          window.location.search = "?" + urlSearchParams.toString();
        }
      });
    } else {
      relativeButton.disabled = true;
    }
    pageSection.appendChild(relativeButton);
  }

  /**
   * Gets projects from the backend
   * @author Robin Walthuis
   * @returns Either project data or undefined
   */
  async getProjects(): Promise<
    | {
        projectAmount: number;
        projectData: ProjectData[];
      }
    | undefined
  > {
    const response = await fetch(
      `http://localhost:4001/projects?offset=${this.page * 60}&name=${
        this.name
      }&username=${this.username}&finished=${
        this.finished
      }&tags=${JSON.stringify(this.tags)}`,
      { method: "GET" }
    );
    if (response.status === 200) {
      return (await response.json()) as Promise<{
        projectAmount: number;
        projectData: ProjectData[];
      }>;
    } else {
      return undefined;
    }
  }

  /**
   * Creates the project status portion of a project card
   * @author Robin Walthuis
   * @param raised The amount of money a project has already raised
   * @returns The project status section element
   */
  createProjectStatus(raised: number): HTMLElement {
    const projectStatus = Object.assign(document.createElement("section"), {
      className: "project-status-section",
    });
    projectStatus.appendChild(
      Object.assign(document.createElement("p"), {
        innerText: this.finished ? "Finished" : "Live",
        className: "project-status",
      })
    );
    projectStatus.appendChild(
      Object.assign(document.createElement("p"), {
        innerText: "€" + raised.toFixed(2) + " raised",
        className: "project-progress",
      })
    );
    return projectStatus;
  }
}

/**
 * Creates the front image portion of a project card
 * @author Robin Walthuis
 * @param frontImagePath The link to the front image of the project
 * @returns The image wrapper section element
 */
function createFrontImage(frontImagePath: string | null): HTMLElement {
  const frontImageWrapper = Object.assign(document.createElement("section"), {
    className: "front-image-wrapper",
  });
  const frontImage = Object.assign(document.createElement("img"), {
    className: "front-image",
  });
  if (frontImagePath !== null) {
    frontImage.src = frontImagePath;
  }
  frontImageWrapper.appendChild(frontImage);
  return frontImageWrapper;
}

/**
 * Creates the project statistics part of the project card
 * @author Robin Walthuis
 * @param projectData All project data
 * @returns A section element with the project statistics
 */
function createProjectStatistics(projectData: ProjectData): HTMLElement {
  const projectStatistics = Object.assign(document.createElement("section"), {
    className: "project-statistics",
  });
  const creatorSection = Object.assign(document.createElement("section"), {
    className: "creator-section",
  });
  const creatorLink = Object.assign(document.createElement("a"), {
    className: "creator-link",
    href: "",
  }); //TODONTS Fix link
  creatorLink.append(
    Object.assign(document.createElement("img"), {
      src: projectData.profilePicturePath,
      className: "creator-profile",
    }),
    document.createTextNode(projectData.username)
  );
  creatorSection.appendChild(creatorLink);
  projectStatistics.appendChild(creatorSection);
  projectStatistics.appendChild(
    Object.assign(document.createElement("p"), {
      innerText: projectData.backers.toString() + " Backers",
      className: "project-backers",
    })
  );
  projectStatistics.appendChild(
    Object.assign(document.createElement("p"), {
      innerText: projectData.tiers.toString() + " Tiers",
      className: "project-tiers",
    })
  );
  projectStatistics.appendChild(
    Object.assign(document.createElement("p"), {
      innerText:
        timeDifference(Date.now(), projectData.deadline * 1000) + " left",
      className: "project-deadline",
    })
  );
  return projectStatistics;
}

/**
 * Loads all tags as autocomplete options and adds an event listener to show relevant ones
 * @author Robin Walthuis
 * @param tags An array of all possible tags to filter for
 */
function autocomplete(tags: Array<{ name: string }>): void {
  const tagsSearchInput = document.getElementById(
    "tags-search-input"
  ) as HTMLInputElement;
  const autocompleteSection = document.getElementById(
    "autocomplete-section"
  ) as HTMLElement;
  tags.forEach((tag) => {
    autocompleteSection.appendChild(
      createAutocompleteItem(tag.name, autocompleteSection, tagsSearchInput)
    );
  });
  tagsSearchInput.addEventListener("input", () => {
    setAutocompleteOptions(autocompleteSection, tagsSearchInput);
  });
}

/**
 * Creates an autocomplete option from a tag
 * @author Robin Walthuis
 * @param tagName The name of the tag
 * @param autocompleteSection The section this option will be appended to
 * @param tagsSearchInput The tags search input box
 * @returns A html section element representing the autocomplete option
 */
function createAutocompleteItem(
  tagName: string,
  autocompleteSection: HTMLElement,
  tagsSearchInput: HTMLInputElement
): HTMLElement {
  const autocompleteItem = Object.assign(document.createElement("section"), {
    innerHTML: tagName,
    id: `autocomplete-tag-${tagName}`,
  });
  autocompleteItem.addEventListener("click", () => {
    tagsSearchInput.parentElement?.insertBefore(
      createTag(autocompleteItem.innerText),
      tagsSearchInput
    );
    tagsSearchInput.value = "";
    setAutocompleteOptions(autocompleteSection, tagsSearchInput);
  });
  return autocompleteItem;
}

/**
 * Disables all autocomplete options that don't match the inputted text, and enables all those that do
 * @author Robin Walthuis
 * @param autocompleteSection The section containing the autocomplete options
 * @param tagsSearchInput The input box for tag filters
 */
function setAutocompleteOptions(
  autocompleteSection: HTMLElement,
  tagsSearchInput: HTMLInputElement
): void {
  Array.from(autocompleteSection.children).forEach((element) => {
    if (
      element.innerHTML.startsWith(tagsSearchInput.value) &&
      tagsSearchInput.value
    ) {
      element.classList.add("active");
    } else {
      element.classList.remove("active");
    }
  });
}

/**
 * Gets tags from the backend
 * @author Robin Walthuis
 * @returns Either an array of tags or redirects to the error page
 */
async function getTags(): Promise<Array<{ name: string }> | undefined> {
  const response = await fetch("http://localhost:4001/projects/tags", {
    method: "GET",
  });
  if (response.status === 200) {
    return (await response.json()) as Array<{ name: string }>;
  } else {
    RedirectError(response.status.toString(), response.statusText);
    return undefined;
  }
}

void init();
