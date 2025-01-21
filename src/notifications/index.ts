import { RedirectError } from "../error.js";

/**
 * Interface for parsing the response from the backend
 *
 * @author Jordy Mol
 */
interface NotificationData {
    name: string;
    link: string | null;
    description: string;
    read: boolean;
    sentAt: number;
}

/**
 * Initialize function for the notifications page
 *
 * @author Jordy Mol
 * @returns { Promise<void> }
 */
async function init(): Promise<void> {
    await new Notifications().loadNotifications();
}

/**
 * Class to handle notification specific functions
 *
 * @author Jordy Mol
 */
class Notifications {
    /**
     * Async function to load the notifications
     *
     * @author Jordy Mol
     * @returns { Promise<void> }
     */
    public async loadNotifications(): Promise<void> {
        const notifications: {notificationAmount: number, notificationData: NotificationData[]} | boolean = await this.getNotifications();

        if (notifications && typeof(notifications) == "object") {
            notifications.notificationData.forEach((notification: NotificationData) => {
                this.createNotification(notification);
            });
        } else {
            this.informNoNotificationsFound();
        }
    }

    /**
     * Async function to get the notifications for the user
     *
     * @author Jordy Mol
     * @returns { Promise<{notificationAmount: number, notificationData: NotificationData[]} | boolean> }
     */
    private async getNotifications(): Promise<{
        notificationAmount: number,
        notificationData : NotificationData[]
    } | boolean> {
        if (!localStorage.getItem("authToken")) {
            return false;
        }

        const response: Response = await fetch('http://localhost:4001/notifications', {
            method: "GET",
            headers: { "Authorization" : localStorage.getItem("authToken")! }
        });

        if (response.status === 200) {
            return await response.json() as {notificationAmount: number, notificationData: NotificationData[]};
        } else if (response.status !== 404) {
            RedirectError(response.status.toString(), response.statusText);
        }

        // No notifications found
        return false;
    }

    /**
     * Function to create and display a notification
     *
     * @author Jordy Mol
     * @param notificationData Data for the notification
     * @returns { void }
     */
    private createNotification(notificationData: NotificationData): void {
        const notification: HTMLElement = Object.assign(document.createElement("section"), {
            className: "notification",
            id: `notification-${notificationData.name}-${notificationData.sentAt}`
        });

        if (notificationData.read) {
            notification.classList.add("read");
        }

        const topRow: HTMLElement = Object.assign(document.createElement("section"), {
            className: "top-row"
        });

        topRow.appendChild(
            Object.assign(document.createElement("h3"), {
                innerText: notificationData.name,
                className: "notification-name"
            })
        );

        const buttonSection: HTMLElement = Object.assign(document.createElement("section"), {
            className: "button-section hidden expand",
        });

        if (notificationData.link) {
            const projectButton: HTMLButtonElement = Object.assign(document.createElement("button"), {
                className: "button",
                innerText: "Open Project"
            });

            projectButton.addEventListener("click", () => {
                window.location.href = notificationData.link!.toString();
            })

            buttonSection.appendChild(projectButton);
        }

        const archiveButton: HTMLButtonElement = Object.assign(document.createElement("button"), {
            className: "button",
            innerText: "Archive"
        });

        archiveButton.addEventListener("click", () => {
            void this.updateStatus("archived", notificationData, notification);
        })

        buttonSection.appendChild(archiveButton);

        const bottomRow: HTMLElement = Object.assign(document.createElement("section"), {
            className: "bottom-row hidden expand",
        });

        bottomRow.appendChild(Object.assign(document.createElement("p"), {
            className: "notification-description",
            innerText: notificationData.description
        }));

        bottomRow.appendChild(Object.assign(document.createElement("p"), {
            className: "notification-sent-at",
            innerText: `Sent on ${this.formatDate(new Date(notificationData.sentAt * 1000))}`
        }));

        topRow.appendChild(buttonSection);

        notification.appendChild(topRow);
        notification.appendChild(bottomRow);

        notification.addEventListener("click", () => {
            this.toggleHidden(buttonSection, bottomRow);
            void this.updateStatus("read", notificationData, notification);
        });

        document.getElementById("notification-section")?.appendChild(notification);
    }

    /**
     * Function to hide extra notifications information for other notifications and show clicked notification
     *
     * @author Jordy Mol
     * @param buttonSection Section for the buttons
     * @param bottomRow Bottom row of the notification
     * @returns { void }
     */
    private toggleHidden(buttonSection: HTMLElement, bottomRow: HTMLElement): void {
        Array.from(document.getElementsByClassName("expand")).forEach((element) => {
            if (!element.classList.contains("hidden")) {
                element.classList.add("hidden");
            };
        })

        buttonSection.classList.toggle("hidden");
        bottomRow.classList.toggle("hidden");
    }

    /**
     * Function to update notification status
     *
     * @author Jordy Mol
     * @param type Read or archived status
     * @param notificationData Data for the notification
     * @param notification The notification element
     * @returns { Promise<void> }
     */
    private async updateStatus(type: string, notificationData: NotificationData, notification: HTMLElement): Promise<void> {
        if (type == "read" && notificationData.read) {
            return;
        }

        if (type == "archived") {
            if (!confirm("Are you sure you want to archive this notification?")) {
                return;
            }
        }

        const response = await fetch(`http://localhost:4001/notification/${type}`, {
            method: "PATCH",
            //TODO: Add Auth header
            headers: { "content-type": "application/json;charset=UTF-8", "Authorization" : localStorage.getItem("authToken")! },
            body: JSON.stringify({
                name: notificationData.name,
                sentAt: notificationData.sentAt
            })
        });

        if (response.status === 200) {
            if (type == "read") {
                notification.classList.add("read");
            } else {
                notification.remove();
            }
        }
    }

    /**
     * Let the user know that there were no notifications found
     *
     * @author Jordy Mol
     * @returns { void }
     */
    private informNoNotificationsFound(): void {
        document.getElementById("notification-section")?.appendChild(
            Object.assign(document.createElement("p"), {
                innerText: "You currently don't have any notifications.",
                id: "no-notifications-message"
            })
        );
    }

    /**
     * Function to format date
     *
     * @author Jordy Mol
     * @param date The date to format
     * @returns { string }
     */
    private formatDate(date: Date): string {
        const day = date.getDate();
        const month = date.getMonth() + 1;
        const year = date.getFullYear();
        const hours = date.getHours();
        const minutes = date.getMinutes();

        return `${day < 10 ? `0${day}` : day}-${month < 10 ? `0${month}` : month}-${year} ${hours < 10 ? `0${hours}` : hours}:${minutes < 10 ? `0${minutes}` : minutes}`;
    }
}

/**
 * Anonymous async function call
 *
 * @author Jordy Mol
 * @returns { Promise<void> }
 */
(async (): Promise<void> => {
    await init();
})()
.catch(() => {});