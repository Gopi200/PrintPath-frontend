import { RedirectError } from "./error.js";
import { timeDifference, getTemplateAsChildNode } from "./utils.js";
import { default as Comments, loadCommentBar } from "./comments.js";

init();

interface FaqQuestion {
  name: string;
  answer: string;
}

interface Tier {
  name: string;
  price: number;
  description: string;
  rewards: Array<string>;
  imagePath: string | null;
}

interface ProjectUpdate {
  name: string;
  body: string;
}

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
 */
function init(): void{
  addTabBarListeners((elementId) => {
    openTab(elementId);
  });
  loadCommentBar();
  void loadProjectData();
}

/**
 * Gets project data and starts processing and
 * adds event listener to comment button
 */
async function loadProjectData(): Promise<void> {
  const projectData = await getProjectData();
  if (projectData) {
    console.log(projectData);
    processData(projectData);
    resetCommentsOnCommentsOpen(projectData.commentAmount);
  }
}

/**
 * Adds an event listener to refresh comments when the tab is opened
 * @param commentAmount Amount of comments on this project
 */
function resetCommentsOnCommentsOpen(commentAmount: number): void {
  document
    .getElementById("commentsButton")
    ?.addEventListener("click", () => {void resetComments(commentAmount)});
}

/**
 * Adds an event handler to each tab bar button
 * @param eventHandler Event handler that is attatched to the click event of each tab bar button
 */
function addTabBarListeners(eventHandler: (elementId: string) => unknown): void {
  const tabBarButtons = Array.from(
    document.getElementById("tabBar")?.children as HTMLCollection
  ) as HTMLButtonElement[];
  tabBarButtons.forEach((element) => {
    element.addEventListener("click", () => eventHandler(element.id));
  });
}

/**
 * Function to open a content tab on the page
 * @param tabButtonName Name of the button that corresponds to the tab
 */
function openTab(tabButtonName: string): void {
  const selectedTabs = document.getElementsByClassName("selectedTab");
  if (selectedTabs.length > 0) {
    selectedTabs[0].classList.toggle("selectedTab");
  }
  const selectedTabButtons = document.getElementsByClassName("selectedTabButton");
  if (selectedTabButtons.length) {
    selectedTabButtons[0].classList.toggle("selectedTabButton");
  }
  (document.getElementById(tabButtonName) as HTMLElement).classList.toggle(
    "selectedTabButton"
  );
  document
    .getElementById(tabButtonName.slice(0, -6) + "Contents")
    ?.setAttribute("class", "selectedTab");
}

/**
 * Empties the comment contents, then gets comments
 * @param commentAmount Amount of comments in the current project
 */
async function resetComments(commentAmount: number): Promise<void> {
  const comments = document.getElementById("comments") as HTMLElement;
  comments.innerHTML = "";
  const commentsObject = new Comments(commentAmount);
  await commentsObject.loadComments();
  const scrollEventHandler = (): void => {commentsObject.commentScroll()};
  window.addEventListener("scroll", scrollEventHandler);
  addTabBarListeners(() => {
    window.removeEventListener("scroll", scrollEventHandler);
  });
}

/**
 * Requests project data from back-end
 * @returns Either the projectdata or redirects to error page
 */
async function getProjectData(): Promise<ProjectData | undefined> {
  const response = await fetch(
    "http://127.0.0.1:4001/projects/details" + window.location.search,
    { method: "GET" }
  );
  if (response.status === 200) {
    return await response.json() as ProjectData;
  } else {
    RedirectError(response.status.toString(), response.statusText);
    return undefined
  }
}

/**
 * Loads top data, then tab data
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
    selectedTab = "storyButton";
    loadStory(story);
  }
  if (faq !== null) {
    if (selectedTab === "") {
      selectedTab = "faqButton";
    }
    loadFaq(faq);
  }
  if (tiers !== null) {
    if (selectedTab === "") {
      selectedTab = "tiersButton";
    }
    loadTiers(tiers);
  }
  if (updates !== null) {
    if (selectedTab === "") {
      selectedTab = "updatesButton";
    }
    loadUpdates(updates);
  }
  if (selectedTab === "") {
    selectedTab = "commentsButton";
  }
  openTab(selectedTab);
}

/**
 * Loads the contents of the update tab and makes the updates tab bar button visible
 * @param updates Project update data
 */
function loadUpdates(updates: ProjectUpdate[]): void {
  const updatesContents = document.getElementById(
    "updatesContents"
  ) as HTMLElement;
  updates.forEach((updateData) => {
    updatesContents.appendChild(createUpdate(updateData));
  });
  (document.getElementById("updatesButton") as HTMLButtonElement).classList.toggle("visible");
}

/**
 * Loads the contents of the tiers tab and makes the tiers tab bar button visible
 * @param tiers Project tiers data
 */
function loadTiers(tiers: Tier[]): void {
  const tiersContents = document.getElementById("tiersContents") as HTMLElement;
  tiers.forEach((tierData) => {
    tiersContents.appendChild(createTier(tierData));
  });
  (document.getElementById("tiersButton") as HTMLButtonElement).classList.toggle("visible");
}

/**
 * Loads the contents of the FAQ tab and makes the FAQ tab bar button visible
 * @param faq Project FAQ data
 */
function loadFaq(faq: FaqQuestion[]): void {
  const faqContents = document.getElementById("faqContents") as HTMLElement;
  faq.forEach((question) => {
    faqContents.appendChild(createFaqQuestion(question));
  });
  (document.getElementById("faqButton") as HTMLButtonElement).classList.toggle("visible");
}

/**
 * Loads the contents of the story tab and makes the story tab bar button visible
 * @param story Project story
 */
function loadStory(story: string): void {
  const storyContents = document.getElementById("storyContents") as HTMLElement;
  storyContents.innerHTML = story;
  (document.getElementById("storyButton") as HTMLButtonElement).classList.toggle("visible");
}

/**
 * Loads the project details at the top of the page
 * @param name Project name
 * @param profilePicturePath Path to the profile picture of the project creator
 * @param username Username of the project creator
 * @param deadline Project deadline
 * @param raised Amount of money this project has raised
 * @param goal The goal this project is trying to reach
 * @param backers The amount of backers this project has
 * @param frontImagePath Path to the front image of the project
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
  (document.getElementById("projectName") as HTMLElement).appendChild(
    document.createTextNode(name)
  );
  (document.getElementById("creatorProfile") as HTMLImageElement).src =
    profilePicturePath;
  const creatorLink = document.getElementById(
    "creatorLink"
  ) as HTMLAnchorElement;
  creatorLink.appendChild(document.createTextNode(username));
  creatorLink.href = ""; //TODONTS fix link
  (document.getElementById("timeLeft") as HTMLElement).appendChild(
    document.createTextNode(
      timeDifference(Date.now(), deadline * 1000) + " left"
    )
  );
  setStatus(projectPublic, raised, goal);
  (document.getElementById("backers") as HTMLParagraphElement).appendChild(
    document.createTextNode(backers.toString() + " backers")
  );

  if (frontImagePath !== null) {
    (document.getElementById("frontImage") as HTMLImageElement).src =
      frontImagePath;
  }
}

/**
 * If the project is live, displays the goal and progress towards it,
 * otherwise displays project status
 * @param projectPublic Whether or not the project is public
 * @param raised Amount of money this project has raised
 * @param goal The goal this project is trying to reach
 */
function setStatus(projectPublic: boolean, raised: number, goal: number): void {
  if (projectPublic) {
    (
      document.getElementById("goalProgressLabel") as HTMLLabelElement
    ).appendChild(
      document.createTextNode(
        `€${raised.toFixed(2)}/€${goal.toFixed(2)} raised`
      )
    );
    try {
      (document.getElementById("goalProgress") as HTMLProgressElement).value =
        raised / goal;
    } catch {
      (
        document.getElementById("goalProgress") as HTMLProgressElement
      ).value = 1;
    }
    (
      document.getElementById("goalProgressSection") as HTMLElement
    ).style.display = "block";
  } else {
    (document.getElementById("status") as HTMLElement).innerText = "Private";
    //Check for suspended
  }
}

/**
 * Creates an element for a FAQ question
 * @param question FAQ question data
 * @returns FAQ question section element
 */
function createFaqQuestion(question: FaqQuestion): HTMLElement {
  const faqQuestion = document.createElement("section");

  const faqQuestionName = Object.assign(document.createElement("button"), {
    className: "faqQuestionName",
  });
  faqQuestionName.appendChild(document.createTextNode(question.name));
  faqQuestionName.addEventListener("click", () => {
    faqQuestion
      .getElementsByClassName("faqQuestionAnswer")[0]
      .classList.toggle("active");
  });

  faqQuestion.appendChild(faqQuestionName);
  const faqQuestionAnswer = Object.assign(document.createElement("p"), {
    className: "faqQuestionAnswer",
  });
  faqQuestionAnswer.appendChild(document.createTextNode(question.answer));
  faqQuestion.appendChild(faqQuestionAnswer);
  return faqQuestion;
}

/**
 * Creates an element for a project tier
 * @param tierData Project tier data
 * @returns Tier section element
 */
function createTier(tierData: Tier): HTMLElement {
  const tier = Object.assign(document.createElement("section"), {
    className: "tier",
  });
  tier.appendChild(getTemplateAsChildNode("tierTemplate"));
  tier
    .getElementsByClassName("tierName")[0]
    .appendChild(document.createTextNode(tierData.name));
  if (tierData.imagePath !== null) {
    (tier.getElementsByClassName("tierImage")[0] as HTMLImageElement).src =
      tierData.imagePath;
  }
  tier
    .getElementsByClassName("tierPrice")[0]
    .appendChild(document.createTextNode("€" + tierData.price.toFixed(2)));
  tier
    .getElementsByClassName("tierDescription")[0]
    .appendChild(document.createTextNode(tierData.description));
  addTierRewards(
    tierData.rewards,
    tier.getElementsByClassName("tierRewards")[0] as HTMLElement
  );
  //TODONTS Make buy button add tier to shopping cart
  return tier;
}

/**
 * Adds the rewards to the project tier
 * @param rewards List of tier rewards
 * @param tierRewardsSection Section the tier rewards will be added to
 */
function addTierRewards(rewards: string[], tierRewardsSection: HTMLElement): void {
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
 * @param updateData Project update data
 * @returns Project update section element
 */
function createUpdate(updateData: ProjectUpdate): HTMLElement {
  const update = document.createElement("section");
  const updateBody = Object.assign(document.createElement("section"), {
    className: "updateBody",
  });
  updateBody.appendChild(document.createTextNode(updateData.body));
  const readMoreButton = Object.assign(document.createElement("button"), {
    innerHTML: "Read more",
    className: "readMoreButton",
  });
  readMoreButton.addEventListener("click", () => {
    updateBody.classList.toggle("active");
  });

  const updateName = Object.assign(document.createElement("h3"), {
    className: "updateName",
  });
  updateName.appendChild(document.createTextNode(updateData.name));
  update.append(updateName, updateBody, readMoreButton);
  return update;
}
