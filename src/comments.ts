import { RedirectError } from "./error.js";
import { getTemplateAsChildNode, timeDifference } from "./utils.js";

/**
 * An interface of reply data as received from the backend
 * @author Robin Walthuis
 */
interface ReplyData {
  content: string;
  sentAt: number;
  username: string;
  profilePicturePath: string;
  isBacker: boolean;
  User_email: string;
}

/**
 * An interface of comment data as received from the backend
 * @author Robin Walthuis
 */
interface CommentData {
  content: string;
  sentAt: number;
  username: string;
  profilePicturePath: string;
  isBacker: boolean;
  User_email: string;
  replyAmount: number;
  replies: Array<ReplyData>;
}

/**
 * Submits a comment or reply to the back-end
 * @author Robin Walthuis
 * @param form The form element being submitted
 * @param event The submit event
 * @param Comment_User_email The reply parent comment user email
 * @param Comment_sentAt The reply parent comment sentAt timestamp
 */
function commentBarSubmit(
  form: HTMLFormElement,
  Comment_User_email?: string,
  Comment_sentAt?: number,
  replySection?: HTMLElement
): void {
  const content = new FormData(form).get("content") as string;
  if (content !== "") {
    if (
      Comment_User_email === undefined ||
      Comment_sentAt === undefined ||
      replySection === undefined
    ) {
      void placeComment(content);
    } else {
      void placeReply(
        content,
        Comment_User_email,
        Comment_sentAt,
        replySection
      );
    }
  }
}

/**
 * Sends the comment to the back-end
 * @author Robin Walthuis
 * @param content Comment content
 */
async function placeComment(content: string): Promise<void> {
  //TODO add new comment to page
  const projectKey = new URLSearchParams(window.location.search);
  const result = await fetch(`http://localhost:4001/projects/comment`, {
    method: "POST",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      content: content,
      Project_username: projectKey.get("username"),
      Project_createdAt: projectKey.get("createdAt"),
    }),
  });
  if (result.status === 201) {
    const commentData = (await result.json()) as CommentData;
    console.log(commentData);
    document.getElementById("comments")?.prepend(
      Object.assign(createCommentBase(commentData), {
        className: "comment",
      })
    );
  }
}

/**
 * Sends a reply to the back-end
 * @author Robin Walthuis
 * @param content The reply content
 * @param Comment_User_email The reply parent comment user email
 * @param Comment_sentAt The reply parent comment sentAt timestamp
 * @param replySection The section to add the reply to
 */
async function placeReply(
  content: string,
  Comment_User_email: string,
  Comment_sentAt: number,
  replySection: HTMLElement
): Promise<void> {
  //TODO add new reply to page
  const result = await fetch(`http://localhost:4001/projects/reply`, {
    method: "POST",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      content: content,
      Comment_User_email: Comment_User_email,
      Comment_sentAt: Comment_sentAt,
    }),
  });
  if (result.status === 201) {
    const replyData = (await result.json()) as ReplyData;
    replySection.prepend(
      Object.assign(createCommentBase(replyData), {
        className: "comment",
      })
    );
  }
}

/**
 * Sends a request to edit a comment to the back-end
 * @author Robin Walthuis
 * @param content The new comment content
 * @param sentAt The timestamp at which the comment was originally sent
 * @param comment The comment being edited
 */
async function editComment(
  content: string,
  sentAt: number,
  comment: HTMLElement
): Promise<void> {
  //TODO add new reply to page
  const result = await fetch(`http://localhost:4001/projects/comment`, {
    method: "PATCH",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      content: content,
      sentAt: sentAt,
    }),
  });
  if (result.status === 200) {
    comment.getElementsByClassName("comment-content")[0].innerHTML = content;
  }
}

/**
 * Sends a request to remove a comment to the back-end
 * @author Robin Walthuis
 * @param sentAt The comment sentAt timestamp
 * @param comment the comment element being deleted
 */
async function removeComment(
  sentAt: number,
  comment: HTMLElement
): Promise<void> {
  const result = await fetch(`http://localhost:4001/projects/comment`, {
    method: "DELETE",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      sentAt: sentAt,
    }),
  });
  if (result.status === 200) {
    comment.parentElement?.removeChild(comment);
  }
}

/**
 * Sends a request to edit a reply to the back-end
 * @author Robin Walthuis
 * @param content The new reply content
 * @param sentAt The timestamp of when the original reply was sent
 * @param reply The reply object being edited
 */
async function editReply(
  content: string,
  sentAt: number,
  reply: HTMLElement
): Promise<void> {
  //TODO add new reply to page
  const result = await fetch(`http://localhost:4001/projects/reply`, {
    method: "PATCH",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      content: content,
      sentAt: sentAt,
    }),
  });
  if (result.status === 200) {
    reply.getElementsByClassName("comment-content")[0].innerHTML = content;
  }
}

/**
 * Sends a request to remove a reply to the back-end
 * @author Robin Walthuis
 * @param sentAt The reply parent comment sentAt timestamp
 * @param reply The reply element being deleted
 */
async function removeReply(sentAt: number, reply: HTMLElement): Promise<void> {
  const result = await fetch(`http://localhost:4001/projects/reply`, {
    method: "DELETE",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      sentAt: sentAt,
    }),
  });
  if (result.status === 200) {
    reply.parentElement?.removeChild(reply);
  }
}

/**
 * Creates a form where a user can edit their comment
 * @author Robin Walthuis
 * @param sentAt The timestamp at which the comment or reply was sent
 * @param isComment Whether the comment is an actual comment or a reply
 * @param comment The comment object that is being edited
 * @returns A form where a user can edit their comment
 */
function createEditArea(
  sentAt: number,
  isComment: boolean,
  comment: HTMLElement
): HTMLFormElement {
  const editArea = document.createElement("form");
  editArea.className = "edit-area";
  editArea.addEventListener("submit", function (event) {
    event.preventDefault();
    submitEdit(this, sentAt, isComment, comment);
  });
  const contentInput = document.createElement("input");
  contentInput.name = "content";
  const submitEditButton = document.createElement("button");
  submitEditButton.type = "submit";
  submitEditButton.innerText = "submit";
  editArea.append(contentInput, submitEditButton);
  return editArea;
}

/**
 * Submits the edit form, creating the request depending on whether it is a comment or a reply
 * @author Robin Walthuis
 * @param form The edit comment form
 * @param event The submit event of the form
 * @param sentAt The time at which the comment was sent
 * @param isComment Whether it is a comment or a reply
 */
function submitEdit(
  form: HTMLFormElement,
  sentAt: number,
  isComment: boolean,
  comment: HTMLElement
): void {
  const content: string | undefined = new FormData(form)
    .get("content")
    ?.toString();
  if (content !== "" && content !== undefined) {
    if (isComment) {
      void editComment(content, sentAt, comment);
    } else {
      void editReply(content, sentAt, comment);
    }
  } else {
    //Handle the empty
  }
}

/**
 * Makes the comment bar visible if the user is logged in, adds submit listener
 * @author Robin Walthuis
 */
export function loadCommentBar(): void {
  const commentBar = document.getElementById("comment-bar") as HTMLFormElement;
  if (localStorage.getItem("authToken")) {
    commentBar.style.display = "block";
    commentBar.addEventListener("submit", (event) => {
      event.preventDefault();
      commentBarSubmit(commentBar);
    });
  }
}

/**
 * Creates a base comment that can be used for either a reply or a comment
 * @author Robin Walthuis
 * @param commentData Comment data
 * @returns Base comment section element
 */
function createCommentBase(commentData: ReplyData): HTMLElement {
  const comment = document.createElement("section");
  comment.appendChild(getTemplateAsChildNode("comment-base-template"));
  (
    comment.getElementsByClassName("commentor-link")[0] as HTMLAnchorElement
  ).href = ""; //TODONTS link to user profile
  (
    comment.getElementsByClassName("commentor-profile")[0] as HTMLImageElement
  ).src = commentData.profilePicturePath;
  comment
    .getElementsByClassName("commentor-name")[0]
    .appendChild(document.createTextNode(commentData.username));
  comment
    .getElementsByClassName("comment-time-since")[0]
    .appendChild(
      document.createTextNode(
        timeDifference(commentData.sentAt * 1000, Date.now()) + " ago"
      )
    );
  comment
    .getElementsByClassName("commentor-status")[0]
    .appendChild(
      document.createTextNode(
        parseSenderStatus(commentData.username, commentData.isBacker)
      )
    );
  comment
    .getElementsByClassName("comment-content")[0]
    .appendChild(document.createTextNode(commentData.content));
  if (commentData.username === localStorage.getItem("username")) {
    //Check if the comment was made by the logged in user
    const commentorButtons = document.createElement("section");
    commentorButtons.className = "commentor-buttons";
    const deleteButton = document.createElement("button");
    deleteButton.innerText = "X";
    deleteButton.className = "delete-comment button";
    const editButton = document.createElement("button");
    editButton.innerHTML = "&ZeroWidthSpace;";
    editButton.className = "edit-comment button";
    editButton.addEventListener("click", () => {
      comment
        .getElementsByClassName("edit-area")[0]
        .classList.toggle("visible");
    });
    const isComment: boolean = "replyAmount" in commentData;
    const editArea = createEditArea(commentData.sentAt, isComment, comment);
    if (isComment) {
      deleteButton.addEventListener("click", () => {
        if (confirm("Are you sure?")) {
          void removeComment(commentData.sentAt, comment);
        }
      });
    } else {
      deleteButton.addEventListener("click", () => {
        if (confirm("Are you sure?")) {
          void removeReply(commentData.sentAt, comment);
        }
      });
    }
    commentorButtons.append(editButton, deleteButton, editArea);
    comment.append(commentorButtons);
  }
  return comment;
}

/**
 * The class used for loading in comments
 * @author Robin Walthuis
 */
export default class Comments {
  private loadedCommentAmount: number = 0;

  /**
   * Creates an object of the comments class
   * @author Robin Walthuis
   * @param commentAmount The total amount of comments on the current project
   */
  constructor(private commentAmount: number) {}

  /**
   * Loads more comments if the user is close to scrolling to the bottom of the window
   * @author Robin Walthuis
   */
  commentScroll(): void {
    if (
      window.scrollY + window.innerHeight >=
      document.body.offsetHeight - 3000
    ) {
      void this.loadComments();
    }
  }

  /**
   * Gets a specific amount of comments from the back-end
   * @author Robin Walthuis
   * @param limit The amount of comments that should be requested
   * @returns An array of commentdata
   */
  private async getCommentData(
    limit: number
  ): Promise<Array<CommentData> | undefined> {
    const response = await fetch(
      `http://localhost:4001/projects/comments${window.location.search}&LIMIT=${limit}&OFFSET=${this.loadedCommentAmount}`,
      { method: "GET" }
    );
    if (response.status === 200) {
      this.loadedCommentAmount += limit;
      return (await response.json()) as CommentData[];
    } else {
      RedirectError(response.status.toString(), response.statusText);
      return undefined;
    }
  }

  /**
   * Calculates the amount of comments that should be requested and requests them
   * @author Robin Walthuis
   */
  async loadComments(): Promise<void> {
    const limit = Math.min(20, this.commentAmount - this.loadedCommentAmount);
    if (limit > 0) {
      const allCommentData = await this.getCommentData(limit);
      if (allCommentData) {
        processComments(allCommentData);
      }
    }
  }
}

/**
 * Creates a comment element for each comment
 * @author Robin Walthuis
 * @param allCommentData Array of comment data from back-end
 */
function processComments(allCommentData: CommentData[]): void {
  const commentsSection = document.getElementById("comments") as HTMLElement;
  allCommentData.forEach((commentData) => {
    const comment = Object.assign(createCommentBase(commentData), {
      className: "comment",
    });

    createReplies(
      comment,
      commentData.replies,
      commentData.replyAmount,
      commentData.User_email,
      commentData.sentAt
    );
    commentsSection.appendChild(comment);
  });
}

/**
 * Creates a reply button and bar and adds replies to the comment element
 * @author Robin Walthuis
 * @param comment Comment element
 * @param replyData Reply data
 * @param replyAmount Amount of replies this comment has
 * @param User_email The email of the commentor
 * @param sentAt Timestamp at which the comment was sent
 */
function createReplies(
  comment: HTMLElement,
  replyData: ReplyData[],
  replyAmount: number,
  User_email: string,
  sentAt: number
): void {
  comment.appendChild(
    new Replies(
      replyData === null ? [] : replyData,
      replyAmount,
      User_email,
      sentAt
    ).repliesElement
  );
  console.log(1);
  console.log(replyData);
  if (localStorage.getItem("authToken")) {
    console.log(2);
    const replyButton = Object.assign(document.createElement("button"), {
      innerHTML: "Reply",
    });
    const replySection = comment.getElementsByClassName(
      "replies"
    )[0] as HTMLElement;
    console.log(replySection);
    replyButton.addEventListener("click", () => {
      const replyBar = document.getElementById("reply-bar");
      if (replyBar !== null) {
        replyBar.parentElement?.removeChild(replyBar);
      }
      comment.insertBefore(
        createReplyBar(User_email, sentAt, replySection),
        replySection
      );
    });
    comment.appendChild(replyButton);
  }
}

/**
 * Checks the status of the commentor
 * @author Robin Walthuis
 * @param username Username of the commentor
 * @param isBacker Whether the commentor is a backer or not
 * @returns A string of the senders status
 */
function parseSenderStatus(username: string, isBacker: boolean): string {
  const projectUsername = new URLSearchParams(window.location.search).get(
    "username"
  ) as string;
  if (projectUsername === username) {
    return "Creator";
  } else if (isBacker) {
    return "Backer";
  } else {
    return "Visitor";
  }
}

/**
 * Creates a form where one can write a reply to a comment
 * @author Robin Walthuis
 * @param User_email User email of the writer of the parent comment
 * @param sentAt sentAt timestamp of the parent comment
 * @param replySection The section to apply replies to
 * @returns Reply bar form element
 */
function createReplyBar(
  User_email: string,
  sentAt: number,
  replySection: HTMLElement
): HTMLFormElement {
  const replyBar = Object.assign(document.createElement("form"), {
    id: "reply-bar",
  });
  replyBar.addEventListener("submit", function (event) {
    event.preventDefault();
    commentBarSubmit(this, User_email, sentAt, replySection);
  });
  const input = Object.assign(document.createElement("input"), {
    type: "text",
    name: "content",
  });
  const send = Object.assign(document.createElement("button"), {
    type: "submit",
    innerHTML: "Send",
  });
  const cancel = Object.assign(document.createElement("button"), {
    innerHTML: "Cancel",
  });
  cancel.addEventListener("click", () => {
    replyBar.parentElement?.removeChild(replyBar);
  });
  replyBar.append(input, cancel, send);
  return replyBar;
}

/**
 * The class used to load in comment replies
 * @author Robin Walthuis
 */
class Replies {
  loadedReplyAmount: number = 2;
  repliesElement!: HTMLElement;

  /**
   * Creates an object of the replies class
   * @author Robin Walthuis
   * @param repliesData The data of already loaded replies
   * @param replyAmount The amount of replies
   * @param User_email The email of the writer of the parent comment
   * @param sentAt The timestamp at which the parent comment was sent
   */
  constructor(
    repliesData: ReplyData[],
    private replyAmount: number,
    User_email: string,
    sentAt: number
  ) {
    this.createRepliesSection(repliesData, User_email, sentAt);
  }

  /**
   * Creates a replies section and adds a more replies button if there are more than 2 replies on a comment
   * @author Robin Walthuis
   * @param repliesData Array of reply data
   * @param User_email User email of the writer of the parent comment
   * @param sentAt sentAt timestamp of the parent comment
   */
  private createRepliesSection(
    repliesData: ReplyData[],
    User_email: string,
    sentAt: number
  ): void {
    const replies = Object.assign(document.createElement("section"), {
      className: "replies",
    });
    repliesData.forEach((replyData) => {
      replies.appendChild(
        Object.assign(createCommentBase(replyData), { className: "reply" })
      );
    });

    this.repliesElement = replies;

    if (this.replyAmount > 2) {
      replies.appendChild(this.moreReplies(User_email, sentAt));
    }
  }

  /**
   * Creates a button element that loads more replies when clicked
   * @author Robin Walthuis
   * @param User_email User email of the writer of the parent comment
   * @param sentAt sentAt timestamp of the parent comment
   * @returns More replies button element
   */
  private moreReplies(User_email: string, sentAt: number): HTMLButtonElement {
    const moreRepliesButton = Object.assign(document.createElement("button"), {
      className: "more-replies-button",
      innerHTML: "More replies",
    });
    moreRepliesButton.addEventListener("click", () => {
      void this.getMoreReplies(User_email, sentAt);
    });
    return moreRepliesButton;
  }

  /**
   * Tries to get more replies and adds them to the specified comment, removes the more replies button.
   * @author Robin Walthuis
   * @param User_email User email of the writer of the parent comment
   * @param sentAt sentAt timestamp of the parent comment
   */
  async getMoreReplies(User_email: string, sentAt: number): Promise<void> {
    const repliesData = await this.getReplies(User_email, sentAt);
    if (repliesData) {
      this.addMoreReplies(repliesData);
    }
    this.removeMoreReplies();
  }

  /**
   * Adds more replies before the more replies button element
   * @author Robin Walthuis
   * @param repliesData Array of replies to be added
   */
  addMoreReplies(repliesData: ReplyData[]): void {
    repliesData.forEach((replyData) => {
      const reply: HTMLElement = createCommentBase(replyData);
      reply.className = "reply";
      this.repliesElement.insertBefore(
        reply,
        this.repliesElement.getElementsByClassName("more-replies-button")[0]
      );
    });
  }

  /**
   * Removes the more replies button if all replies have been collected
   * @author Robin Walthuis
   */
  private removeMoreReplies(): void {
    if (this.loadedReplyAmount === this.replyAmount) {
      this.repliesElement.removeChild(
        this.repliesElement.getElementsByClassName("more-replies-button")[0]
      );
    }
  }

  /**
   * Requests a specific amount of replies from the back-end
   * @author Robin Walthuis
   * @param ProjectComment_User_email User email of the writer of the parent comment
   * @param ProjectComment_sentAt sentAt timestamp of the parent comment
   * @returns An array of replies, or redirects to the error page
   */
  async getReplies(
    ProjectComment_User_email: string,
    ProjectComment_sentAt: number
  ): Promise<Array<ReplyData> | undefined> {
    const limit = Math.min(20, this.replyAmount - this.loadedReplyAmount);
    const response = await fetch(
      `http://localhost:4001/projects/replies?User_email=${ProjectComment_User_email}&sentAt=${ProjectComment_sentAt}&LIMIT=${limit}&OFFSET=${this.loadedReplyAmount}`,
      { method: "GET" }
    );
    if (response.status === 200) {
      this.loadedReplyAmount += limit;
      return (await response.json()) as ReplyData[];
    } else {
      RedirectError(response.status.toString(), response.statusText);
      return undefined;
    }
  }
}
