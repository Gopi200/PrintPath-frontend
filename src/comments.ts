import { RedirectError } from "./error.js";
import { getTemplateAsChildNode, timeDifference } from "./utils.js";

interface ReplyData {
  content: string;
  sentAt: number;
  username: string;
  profilePicturePath: string;
  isBacker: 1 | null;
  User_email: string;
}

interface CommentData {
  content: string;
  sentAt: number;
  username: string;
  profilePicturePath: string;
  isBacker: 1 | null;
  User_email: string;
  replyAmount: number;
  replies: Array<ReplyData>;
}

/**
 * Submits a comment or reply to the back-end
 * @param form The form element being submitted
 * @param event The submit event
 * @param Comment_User_email The reply parent comment user email
 * @param Comment_sentAt The reply parent comment sentAt timestamp
 */
function commentBarSubmit(
  form: HTMLFormElement,
  event: SubmitEvent,
  Comment_User_email?: string,
  Comment_sentAt?: number
): void {
  event.preventDefault();
  const content = new FormData(form).get("content") as string;
  if (content !== "") {
    if (Comment_User_email === undefined || Comment_sentAt === undefined) {
      placeComment(content);
    } else {
      placeReply(content, Comment_User_email, Comment_sentAt);
    }
  }
}

/**
 * Sends the comment to the back-end
 * @param content Comment content
 */
function placeComment(content: string): void {
  //TODO add new comment to page
  const projectKey = new URLSearchParams(window.location.search);
  void fetch(`http://127.0.0.1:4001/projects/comment`, {
    method: "POST",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      content: content,
      Project_User_email: projectKey.get("User_email"), //TODOTS needs to work with username now
      Project_createdAt: projectKey.get("createdAt"),
    }),
  });
}

/**
 * Sends a reply to the back-end
 * @param content The reply content
 * @param Comment_User_email The reply parent comment user email
 * @param Comment_sentAt The reply parent comment sentAt timestamp
 */
function placeReply(
  content: string,
  Comment_User_email: string,
  Comment_sentAt: number
): void {
  //TODO add new reply to page
  void fetch(`http://127.0.0.1:4001/projects/reply`, {
    method: "POST",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      content: content,
      Comment_User_email: Comment_User_email,
      Comment_sentAt: Comment_sentAt,
    }),
  });
}

/**
 * Sends a reply to the back-end
 * @param content The reply content
 * @param sentAt The reply parent comment sentAt timestamp
 */
function editComment(
  content: string,
  sentAt: number
): void {
  //TODO add new reply to page
  void fetch(`http://127.0.0.1:4001/projects/comment`, {
    method: "PATCH",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      content: content,
      sentAt: sentAt,
    }),
  });
}

/**
 * Sends a reply to the back-end
 * @param sentAt The reply parent comment sentAt timestamp
 */
function removeComment(
  sentAt: number
): void {
  //TODO add new reply to page
  void fetch(`http://127.0.0.1:4001/projects/comment`, {
    method: "DELETE",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      sentAt: sentAt,
    }),
  });
}

/**
 * Sends a reply to the back-end
 * @param content The reply content
 * @param sentAt The reply parent comment sentAt timestamp
 */
function editReply(
  content: string,
  sentAt: number
): void {
  //TODO add new reply to page
  void fetch(`http://127.0.0.1:4001/projects/reply`, {
    method: "PATCH",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      content: content,
      sentAt: sentAt,
    }),
  });
}

/**
 * Sends a reply to the back-end
 * @param sentAt The reply parent comment sentAt timestamp
 */
function removeReply(
  sentAt: number
): void {
  //TODO add new reply to page
  void fetch(`http://127.0.0.1:4001/projects/reply`, {
    method: "DELETE",
    headers: { "content-type": "application/json;charset=UTF-8" },
    body: JSON.stringify({
      authToken: localStorage.getItem("authToken"),
      sentAt: sentAt,
    }),
  });
}

function createEditArea(sentAt:number, isComment:boolean):HTMLFormElement {
  const editArea = document.createElement("form");
  editArea.className = "edit-area";
  editArea.addEventListener("submit", function (event) {submitEdit(this, event, sentAt, isComment)})
  const contentInput = document.createElement("input");
  contentInput.name = "content"
  const submitEditButton = document.createElement("button");
  submitEditButton.type = "submit"
  submitEditButton.innerText = "submit"
  editArea.append(contentInput, submitEditButton)
  return editArea
}

function submitEdit(form:HTMLFormElement, event:SubmitEvent, sentAt:number, isComment:boolean): void {
  event.preventDefault()
  const content:string|undefined = new FormData(form).get("content")?.toString()
  if (content !== "" && content !== undefined) {
    if (isComment) {
      editComment(content, sentAt)
    } else {
      editReply(content, sentAt)
    }
  } else {
    //Handle the empty
  }
}

/**
 * Makes the comment bar visible if the user is logged in, adds submit listener
 */
export function loadCommentBar(): void {
  const commentBar = document.getElementById("comment-bar") as HTMLFormElement;
  if (localStorage.getItem("authToken")) {
    commentBar.style.display = "block";
    commentBar.addEventListener("submit", (event) => {
      commentBarSubmit(commentBar, event);
    });
  }
}

/**
 * Creates a base comment that can be used for either a reply or a comment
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
  console.log(commentData.username)
  if (commentData.username === localStorage.getItem("username")) { //Check if the comment was made by the logged in user
    const commentorButtons = document.createElement("section")
    commentorButtons.className = "commentor-buttons"
    const deleteButton = document.createElement("button");
    deleteButton.innerText = "X"
    deleteButton.className = "delete-comment button"
    const editButton = document.createElement("button");
    editButton.innerHTML = "&ZeroWidthSpace;"
    editButton.className = "edit-comment button"
    editButton.addEventListener("click", () => {comment.getElementsByClassName("edit-area")[0].classList.toggle("visible")})
    const isComment:boolean = "replyAmount" in commentData
    const editArea = createEditArea(commentData.sentAt, isComment)
      if (isComment) {
        deleteButton.addEventListener("click", () => {removeComment(commentData.sentAt)})
      } else {
        deleteButton.addEventListener("click", () => {removeReply(commentData.sentAt)})
      }
      commentorButtons.append(editButton, deleteButton, editArea)
      comment.append(commentorButtons)
    }
  return comment;
}

export default class Comments {
  private loadedCommentAmount: number = 0;

  constructor(private commentAmount: number) {}

  /**
   * Loads more comments if the user is close to scrolling to the bottom of the window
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
   * @param limit The amount of comments that should be requested
   * @returns An array of commentdata
   */
  private async getCommentData(
    limit: number
  ): Promise<Array<CommentData> | undefined> {
    const response = await fetch(
      `http://127.0.0.1:4001/projects/comments${window.location.search}&LIMIT=${limit}&OFFSET=${this.loadedCommentAmount}`,
      { method: "GET" }
    );
    if (response.status === 200) {
      this.loadedCommentAmount += limit;
      return await response.json() as CommentData[];
    } else {
      RedirectError(response.status.toString(), response.statusText);
      return undefined
    }
  }

  /**
   * Calculates the amount of comments that should be requested and requests them
   */
  async loadComments(): Promise<void> {
    const limit = Math.min(20, this.commentAmount - this.loadedCommentAmount);
    if (limit > 0) {
      const allCommentData = await this.getCommentData(limit);
      console.log(allCommentData);
      if (allCommentData) {
        processComments(allCommentData);
      }
    }
  }
}

/**
 * Creates comment element for each comment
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
 * @param comment Comment element
 * @param replyData Reply data
 * @param replyAmount Amount of replies this comment has
 * @param User_email User email of the commentor
 * @param sentAt sentAt timestamp of the comment
 */
function createReplies(
  comment: HTMLElement,
  replyData: ReplyData[],
  replyAmount: number,
  User_email: string,
  sentAt: number
): void {
  if (localStorage.getItem("authToken")) {
    const replyButton = Object.assign(document.createElement("button"), {
      innerHTML: "Reply",
    });
    replyButton.addEventListener("click", () => {
      const replyBar = document.getElementById("reply-bar");
      if (replyBar !== null) {
        replyBar.parentElement?.removeChild(replyBar);
      }
      comment.insertBefore(
        createReplyBar(User_email, sentAt),
        comment.getElementsByClassName("replies")[0]
      );
    });
    comment.appendChild(replyButton);
  }
  if (replyData !== null) {
    comment.appendChild(
      new Replies(replyData, replyAmount, User_email, sentAt).repliesElement
    );
  }
}

/**
 * Checks the status of the commentor
 * @param username Username of the commentor
 * @param isBacker Whether the commentor is a backer or not
 * @returns
 */
function parseSenderStatus(username: string, isBacker: number | null): string {
  const projectUsername = new URLSearchParams(window.location.search).get(
    "username"
  ) as string;
  let senderStatus: string = "";
  if (projectUsername === username) {
    senderStatus = "Creator";
  } else if (isBacker === 1) {
    senderStatus = "Backer";
  }
  return senderStatus;
}

/**
 * Creates a form where one can write a reply to a comment
 * @param User_email User email of the writer of the parent comment
 * @param sentAt sentAt timestamp of the parent comment
 * @returns Reply bar form element
 */
function createReplyBar(User_email: string, sentAt: number): HTMLFormElement {
  const replyBar = Object.assign(document.createElement("form"), {
    id: "reply-bar",
  });
  replyBar.addEventListener("submit", function (event) {
    commentBarSubmit(this, event, User_email, sentAt);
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

class Replies {
  loadedReplyAmount: number = 2;
  repliesElement!: HTMLElement;

  constructor(
    repliesData: ReplyData[],
    private replyAmount: number,
    User_email: string,
    sentAt: number
  ) {
    this.createRepliesSection(repliesData, User_email, sentAt);
  }

  /**
   * Creates a replies section and adds a more replies button if there are more than 2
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
   * @param User_email User email of the writer of the parent comment
   * @param sentAt sentAt timestamp of the parent comment
   * @returns More replies button element
   */
  private moreReplies(User_email: string, sentAt: number): HTMLButtonElement {
    const moreRepliesButton = Object.assign(document.createElement("button"), {
      className: "more-replies-button",
      innerHTML: "More replies",
    });
    moreRepliesButton.addEventListener("click", () => {void this.getMoreReplies(User_email, sentAt)});
    return moreRepliesButton;
  }

  /**
   * Tries to get more replies and adds them to the specified comment, removes the more replies button.
   * @param User_email User email of the writer of the parent comment
   * @param sentAt sentAt timestamp of the parent comment
   */
  async getMoreReplies(User_email: string, sentAt: number): Promise<void> {
    const repliesData = await this.getReplies(User_email, sentAt);
    console.log(repliesData);
    if (repliesData) {
      this.addMoreReplies(repliesData);
    }
    this.removeMoreReplies();
  }

  /**
   * Adds more replies before the more replies button element
   * @param repliesData Array of replies to be added
   */
  addMoreReplies(repliesData: ReplyData[]): void {
    repliesData.forEach((replyData) => {
      const reply: HTMLElement = createCommentBase(replyData);
      reply.className = "reply"
      this.repliesElement.insertBefore(
        reply,
        this.repliesElement.getElementsByClassName("more-replies-button")[0]
      );
    });
  }

  /**
   * Removes the more replies button if all replies have been collected
   */
  private removeMoreReplies(): void {
    if (this.loadedReplyAmount === this.replyAmount) {
      this.repliesElement.removeChild(
        this.repliesElement.getElementsByClassName("more-replies-button")[0]
      );
    }
  }

  /**
   * Requests an amount of replies from the back-end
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
      `http://127.0.0.1:4001/projects/replies?User_email=${ProjectComment_User_email}&sentAt=${ProjectComment_sentAt}&LIMIT=${limit}&OFFSET=${this.loadedReplyAmount}`,
      { method: "GET" }
    );
    if (response.status === 200) {
      this.loadedReplyAmount += limit;
      return await response.json() as ReplyData[];
    } else {
      RedirectError(response.status.toString(), response.statusText);
      return undefined
    }
  }
}
