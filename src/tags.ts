import { RedirectError } from "./error.js";

export async function setAutocomplete(): Promise<void> {
  const tags: Array<{ name: string }> | undefined = await getTags();
  if (tags) {
    autocomplete(tags);
  }
}

async function getTags(): Promise<Array<{ name: string }> | undefined> {
  const response = await fetch("http://127.0.0.1:4001/projects/tags", {
    method: "GET",
  });
  if (response.status === 200) {
    return (await response.json()) as Array<{ name: string }>;
  } else {
    RedirectError(response.status.toString(), response.statusText);
    return undefined;
  }
}

function autocomplete(tags: Array<{ name: string }>): void {
  console.log(tags);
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

function createAutocompleteItem(
  tag: string,
  autocompleteSection: HTMLElement,
  tagsSearchInput: HTMLInputElement
): HTMLElement {
  const autocompleteItem = Object.assign(document.createElement("section"), {
    innerHTML: tag,
    id: `autocomplete-tag-${tag}`,
  });
  autocompleteItem.addEventListener("click", () => {
    createTag(autocompleteItem.innerText)
    tagsSearchInput.value = "";
    setAutocompleteOptions(autocompleteSection, tagsSearchInput);
  });
  return autocompleteItem;
}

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

export function createTag(content: string): void {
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

  const autocompleteOption = document.getElementById(
    `autocomplete-tag-${content}`
  );
  if (autocompleteOption !== null) {
    autocompleteSection.removeChild(autocompleteOption);
  }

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
  document
        .getElementById("tags-search")
        ?.insertBefore(
          tag,
          document.getElementById("tags-search-input")
        );
}
