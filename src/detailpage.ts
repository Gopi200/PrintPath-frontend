import { RedirectError } from "./error.js";
import { timeDifference, getTemplateAsChildNode } from "./utils.js";
import { default as Comments, loadCommentBar } from "./comments.js";

init();

/**
 * An interface for the frequently asked question data as received from the backend
 * @author Robin Walthuis
 */
interface FaqQuestion {
  name: string;
  answer: string;
}

/**
 * An interface for the tier data as received from the backend
 * @author Robin Walthuis
 */
interface Tier {
  name: string;
  price: number;
  description: string;
  rewards: Array<string>;
  imagePath: string | null;
  createdAt: number
}

/**
 * An interface for the project update data as received from the backend
 * @author Robin Walthuis
 */
interface ProjectUpdate {
  name: string;
  body: string;
}

/**
 * An interface for the whole project data as received from the backend
 * @author Robin Walthuis
 */
interface ProjectData {
  name: string;
  username: string;
  projectPublic: boolean;
  profilePicturePath: string;
  deadline: number;
  goal: number;
  raised: number;
  backers: number;
  frontImagePath: string | null;
  story: string | null;
  faq: Array<FaqQuestion> | null;
  tiers: Array<Tier> | null;
  updates: Array<ProjectUpdate> | null;
  commentAmount: number;
}

/**
 * Sets up tab bar buttons to open their respective contents,
 * sets up the comment bar and loads project data
 * @author Robin Walthuis
 */
function init(): void {
  addTabBarListeners((elementId) => {
    openTab(elementId);
  });
  loadCommentBar();
  void loadProjectData();
}

/**
 * Gets project data and starts processing and
 * adds event listener to comment button
 * @author Robin Walthuis
 */
async function loadProjectData(): Promise<void> {
  const projectData = await getProjectData();
  if (projectData) {
    processData(projectData);
    resetCommentsOnCommentsOpen(projectData.commentAmount);
  }
}

/**
 * Adds an event listener to refresh comments when the tab is opened
 * @author Robin Walthuis
 * @param commentAmount Amount of comments on this project
 */
function resetCommentsOnCommentsOpen(commentAmount: number): void {
  document.getElementById("comments-button")?.addEventListener("click", () => {
    void resetComments(commentAmount);
  });
}

/**
 * Adds an event handler to each tab bar button
 * @author Robin Walthuis
 * @param eventHandler Event handler that is attatched to the click event of each tab bar button
 */
function addTabBarListeners(
  eventHandler: (elementId: string) => unknown
): void {
  const tabBarButtons = Array.from(
    document.getElementById("tab-bar")?.children as HTMLCollection
  ) as HTMLButtonElement[];
  tabBarButtons.forEach((element) => {
    element.addEventListener("click", () => eventHandler(element.id));
  });
}

/**
 * Function to open a content tab on the page
 * @author Robin Walthuis
 * @param tabButtonName Name of the button that corresponds to the tab
 */
function openTab(tabButtonName: string): void {
  const selectedTabs = document.getElementsByClassName("selected-tab");
  if (selectedTabs.length > 0) {
    selectedTabs[0].classList.toggle("selected-tab");
  }
  const selectedTabButtons = document.getElementsByClassName(
    "selected-tab-button"
  );
  if (selectedTabButtons.length) {
    selectedTabButtons[0].classList.toggle("selected-tab-button");
  }
  (document.getElementById(tabButtonName) as HTMLElement).classList.toggle(
    "selected-tab-button"
  );
  document
    .getElementById(tabButtonName.slice(0, -7) + "-contents")
    ?.setAttribute("class", "selected-tab");
}

/**
 * Empties the comment contents, then gets comments
 * @author Robin Walthuis
 * @param commentAmount Amount of comments in the current project
 */
async function resetComments(commentAmount: number): Promise<void> {
  const comments = document.getElementById("comments") as HTMLElement;
  comments.innerHTML = "";
  const commentsObject = new Comments(commentAmount);
  await commentsObject.loadComments();
  const scrollEventHandler = (): void => {
    commentsObject.commentScroll();
  };
  window.addEventListener("scroll", scrollEventHandler);
  addTabBarListeners(() => {
    window.removeEventListener("scroll", scrollEventHandler);
  });
}

/**
 * Requests project data from back-end
 * @author Robin Walthuis
 * @returns Either the projectdata or redirects to error page
 */
async function getProjectData(): Promise<ProjectData | undefined> {
  const response = await fetch(
    "http://localhost:4001/projects/details" + window.location.search,
    { method: "GET" }
  );
  if (response.status === 200) {
    return (await response.json()) as ProjectData;
  } else {
    RedirectError(response.status.toString(), response.statusText);
    return undefined;
  }
}

/**
 * Loads top data, then tab data
 * @author Robin Walthuis
 * @param data Project data
 */
function processData(data: ProjectData): void {
  loadTopData(
    data.name,
    data.profilePicturePath,
    data.username,
    data.deadline,
    data.raised,
    data.goal,
    data.backers,
    data.frontImagePath,
    data.projectPublic
  );
  loadTabBar(data.story, data.faq, data.tiers, data.updates);
}

/**
 * Loads all tabs and their tab bar buttons, sets one by priority as default selected
 * @author Robin Walthuis
 * @param story Project story
 * @param faq Project FAQ
 * @param tiers Project tiers
 * @param updates Project updates
 */
function loadTabBar(
  story: string | null,
  faq: FaqQuestion[] | null,
  tiers: Tier[] | null,
  updates: ProjectUpdate[] | null
): void {
  let selectedTab = "";
  if (story !== null) {
    selectedTab = "story-button";
    loadStory(story);
  }
  if (faq !== null) {
    if (selectedTab === "") {
      selectedTab = "faq-button";
    }
    loadFaq(faq);
  }
  if (tiers !== null) {
    if (selectedTab === "") {
      selectedTab = "tiers-button";
    }
    loadTiers(tiers);
  }
  if (updates !== null) {
    if (selectedTab === "") {
      selectedTab = "updates-button";
    }
    loadUpdates(updates);
  }
  if (selectedTab === "") {
    selectedTab = "comments-button";
  }
  openTab(selectedTab);
}

/**
 * Loads the contents of the update tab and makes the updates tab bar button visible
 * @author Robin Walthuis
 * @param updates Project update data
 */
function loadUpdates(updates: ProjectUpdate[]): void {
  const updatesContents = document.getElementById(
    "updates-contents"
  ) as HTMLElement;
  updates.forEach((updateData) => {
    updatesContents.appendChild(createUpdate(updateData));
  });
  (
    document.getElementById("updates-button") as HTMLButtonElement
  ).classList.toggle("visible");
}

/**
 * Loads the contents of the tiers tab and makes the tiers tab bar button visible
 * @author Robin Walthuis
 * @param tiers Project tiers data
 */
function loadTiers(tiers: Tier[]): void {
  const tiersContents = document.getElementById(
    "tiers-contents"
  ) as HTMLElement;
  tiers.forEach((tierData) => {
    tiersContents.appendChild(createTier(tierData));
  });
  (
    document.getElementById("tiers-button") as HTMLButtonElement
  ).classList.toggle("visible");
}

/**
 * Loads the contents of the FAQ tab and makes the FAQ tab bar button visible
 * @author Robin Walthuis
 * @param faq Project FAQ data
 */
function loadFaq(faq: FaqQuestion[]): void {
  const faqContents = document.getElementById("faq-contents") as HTMLElement;
  faq.forEach((question) => {
    faqContents.appendChild(createFaqQuestion(question));
  });
  (document.getElementById("faq-button") as HTMLButtonElement).classList.toggle(
    "visible"
  );
}

/**
 * Loads the contents of the story tab and makes the story tab bar button visible
 * @author Robin Walthuis
 * @param story Project story
 */
function loadStory(story: string): void {
  const storyContents = document.getElementById(
    "story-contents"
  ) as HTMLElement;
  storyContents.innerHTML = story;
  (
    document.getElementById("story-button") as HTMLButtonElement
  ).classList.toggle("visible");
}

/**
 * Loads the project details at the top of the page
 * @author Robin Walthuis
 * @param name Project name
 * @param profilePicturePath Link to the profile picture of the project creator
 * @param username Username of the project creator
 * @param deadline Project deadline
 * @param raised Amount of money this project has raised
 * @param goal The goal this project is trying to reach
 * @param backers The amount of backers this project has
 * @param frontImagePath Link to the front image of the project
 * @param projectPublic Whether the project is public
 */
function loadTopData(
  name: string,
  profilePicturePath: string,
  username: string,
  deadline: number,
  raised: number,
  goal: number,
  backers: number,
  frontImagePath: string | null,
  projectPublic: boolean
): void {
  (document.getElementById("project-name") as HTMLElement).appendChild(
    document.createTextNode(name)
  );
  (document.getElementById("creator-profile") as HTMLImageElement).src =
    profilePicturePath;
  const creatorLink = document.getElementById(
    "creator-link"
  ) as HTMLAnchorElement;
  creatorLink.appendChild(document.createTextNode(username));
  creatorLink.href = ""; //TODONTS fix link
  (document.getElementById("time-left") as HTMLElement).appendChild(
    document.createTextNode(
      timeDifference(Date.now(), deadline * 1000) + " left"
    )
  );
  setStatus(projectPublic, raised, goal);
  (document.getElementById("backers") as HTMLParagraphElement).appendChild(
    document.createTextNode(backers.toString() + " backers")
  );

  if (frontImagePath !== null) {
    (document.getElementById("front-image") as HTMLImageElement).src =
      frontImagePath;
  }
}

/**
 * If the project is live, displays the goal and progress towards it,
 * otherwise displays project status
 * @author Robin Walthuis
 * @param projectPublic Whether or not the project is public
 * @param raised Amount of money this project has raised
 * @param goal The goal this project is trying to reach
 */
function setStatus(projectPublic: boolean, raised: number, goal: number): void {
  if (projectPublic) {
    (
      document.getElementById("goal-progress-label") as HTMLLabelElement
    ).appendChild(
      document.createTextNode(
        `€${raised.toFixed(2)}/€${goal.toFixed(2)} raised`
      )
    );
    try {
      (document.getElementById("goal-progress") as HTMLProgressElement).value =
        raised / goal;
    } catch {
      (
        document.getElementById("goal-progress") as HTMLProgressElement
      ).value = 1;
    }
    (
      document.getElementById("goal-progress-section") as HTMLElement
    ).style.display = "block";
  } else {
    (document.getElementById("status") as HTMLElement).innerText = "Private";
    //Check for suspended
  }
}

/**
 * Creates an element for a FAQ question
 * @author Robin Walthuis
 * @param question FAQ question data
 * @returns FAQ question section element
 */
function createFaqQuestion(question: FaqQuestion): HTMLElement {
  const faqQuestion = document.createElement("section");

  const faqQuestionName = Object.assign(document.createElement("button"), {
    className: "faq-question-name",
  });
  faqQuestionName.appendChild(document.createTextNode(question.name));
  faqQuestionName.addEventListener("click", () => {
    faqQuestion
      .getElementsByClassName("faq-question-answer")[0]
      .classList.toggle("active");
  });

  faqQuestion.appendChild(faqQuestionName);
  const faqQuestionAnswer = Object.assign(document.createElement("p"), {
    className: "faq-question-answer",
  });
  faqQuestionAnswer.appendChild(document.createTextNode(question.answer));
  faqQuestion.appendChild(faqQuestionAnswer);
  return faqQuestion;
}

/**
 * Creates an element for a project tier
 * @author Robin Walthuis
 * @param tierData Project tier data
 * @returns Tier section element
 */
function createTier(tierData: Tier): HTMLElement {
  const tier = Object.assign(document.createElement("section"), {
    className: "tier",
  });
  tier.appendChild(getTemplateAsChildNode("tier-template"));
  tier
    .getElementsByClassName("tier-name")[0]
    .appendChild(document.createTextNode(tierData.name));
  if (tierData.imagePath !== null) {
    (tier.getElementsByClassName("tier-image")[0] as HTMLImageElement).src =
      tierData.imagePath;
  }
  tier
    .getElementsByClassName("tier-price")[0]
    .appendChild(document.createTextNode("€" + tierData.price.toFixed(2)));
  tier
    .getElementsByClassName("tier-description")[0]
    .appendChild(document.createTextNode(tierData.description));
  if (tierData.rewards !== null) {
    addTierRewards(
      tierData.rewards,
      tier.getElementsByClassName("tier-rewards")[0] as HTMLElement
    );
  }

  const tierBuyButton:HTMLElement = tier.getElementsByClassName("tier-buy-button")[0] as HTMLElement
  tierBuyButton.addEventListener('click', () => {
    void retrieveProjectTierData(tierData)
})
  return tier;
}

/**
 * Adds the rewards to the project tier
 * @author Robin Walthuis
 * @param rewards List of tier rewards
 * @param tierRewardsSection Section the tier rewards will be added to
 */
function addTierRewards(
  rewards: string[],
  tierRewardsSection: HTMLElement
): void {
  const tierRewards: HTMLLIElement[] = [];
  rewards.forEach((reward) => {
    const tierReward = document.createElement("li");
    tierReward.appendChild(document.createTextNode(reward));
    tierRewards.push(tierReward);
  });
  tierRewardsSection.append(...tierRewards);
}

/**
 * Creates a project update html element
 * @author Robin Walthuis
 * @param updateData Project update data
 * @returns Project update section element
 */
function createUpdate(updateData: ProjectUpdate): HTMLElement {
  const update = document.createElement("section");
  const updateBody = Object.assign(document.createElement("section"), {
    className: "update-body",
  });
  updateBody.appendChild(document.createTextNode(updateData.body));
  const readMoreButton = Object.assign(document.createElement("button"), {
    innerHTML: "Read more",
    className: "read-more-button",
  });
  readMoreButton.addEventListener("click", () => {
    updateBody.classList.toggle("active");
  });

  const updateName = Object.assign(document.createElement("h3"), {
    className: "update-name",
  });
  updateName.appendChild(document.createTextNode(updateData.name));
  update.append(updateName, updateBody, readMoreButton);
  return update;
}

/**
 * retrieves all the needed project tier data in order to send the selected product to the user's shoppingcart
 * @author Denny Ye
 * @param tierData The project tier data
 */
async function retrieveProjectTierData(tierData:Tier):Promise<void> {
  const ProjectTier_Project_createdAt:string = new URLSearchParams(window.location.search).get('createdAt') as string

  const username:string = new URLSearchParams(window.location.search).get('username') as string
  const parsedProjectTier_Project_createdAt = Number(ProjectTier_Project_createdAt);
  const createdAt:number = tierData.createdAt

  if (!ProjectTier_Project_createdAt) {
    throw new Error(`failed to retrieve rojectTier_Project_createdAt properly: ${ProjectTier_Project_createdAt}`)
  }

  if (isNaN(createdAt)) {
    throw new Error(`Error: 'createdAt' value in tierData is not valid: ${createdAt}`);
  }
   
  await addToCart(username, parsedProjectTier_Project_createdAt, createdAt)
}

/**
 * ResponseData interface to retrieve the response data message
 * @author Denny Ye
 */
interface ResponseData {
  message: string;
}
/**
 * sends a POST request to the backend, to append the selected product to the shoppingcart
 * @author Denny Ye
 * @param username the username of the project creator
 * @param unixTImestamp_projectTierProject the time when the project tier project got created at, but in unix timestamp
 * @param unixTImestamp_projectTier the time when the project tier got created at, but in unix timestamp
 */
async function addToCart(username:string, unixTImestamp_projectTierProject:number, unixTImestamp_projectTier:number):Promise<void> {
  const response:Response = await fetch(`http://localhost:4001/shoppingcart`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': localStorage.getItem("authToken")! }, body: JSON.stringify({ username: username, unixTImestamp_projectTierProject: unixTImestamp_projectTierProject, unixTImestamp_projectTier: unixTImestamp_projectTier }) })
  if (response.status === 200) {
    const data:ResponseData = await response.json() as ResponseData;
    console.log(data.message)
  }
  else if(!response.ok) {
    console.log(response.json())
  } else {
    console.log('Product added to shopping cart!')
  }
}