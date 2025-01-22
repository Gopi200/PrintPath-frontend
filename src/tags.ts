import { RedirectError } from "./error.js";

/**
 * Gets tags from backend and sets autocomplete options
 * @author Robin Walthuis
 */
export async function setAutocomplete(): Promise<void> {
  const tags: Array<{ name: string }> | undefined = await getTags();
  if (tags) {
    autocomplete(tags);
  }
}

/**
 * Gets tags from the backend
 * @returns Either an array of tags or redirects to the error page
 * @author Robin Walthuis
 */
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

/**
 * Loads all tags as autocomplete options and adds an event listener to show relevant ones
 * @author Robin Walthuis
 * @param tags An array of all possible tags to filter for
 */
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

/**
 * Creates an autocomplete option from a tag
 * @author Robin Walthuis
 * @param tagName The name of the tag
 * @param autocompleteSection The section this option will be appended to
 * @param tagsSearchInput The tags search input box
 * @returns A html section element representing the autocomplete option
 */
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
    createTag(autocompleteItem.innerText);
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
 * Creates an input used to filter for tags
 * @author Robin Walthuis
 * @param content The name of the tag
 */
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
    ?.insertBefore(tag, document.getElementById("tags-search-input"));
}
