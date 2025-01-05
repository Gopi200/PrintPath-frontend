import { RedirectError } from "../error.js";

/**
 * Interface for parsing the response from the backend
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
 */
async function init(): Promise<void> {
    await new Notifications().loadNotifications();
}

/**
 * Class to handle notification specific functions
 */
class Notifications {
    /**
     * Async function to load the notifications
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
     */
    private async getNotifications(): Promise<{
        notificationAmount: number,
        notificationData : NotificationData[]
    } | boolean> {
        // TODO: Add Auth header
        const response: Response = await fetch('http://127.0.0.1:4001/notifications', {method: "GET"});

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
     * @param notificationData Data for the notification
     */
    private createNotification(notificationData: NotificationData): void {
        const notification: HTMLElement = Object.assign(document.createElement("section"), {
            className: "notification",
            id: `notification-${notificationData.name}-${notificationData.sentAt}`
        });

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
            Array.from(document.getElementsByClassName("expand")).forEach((element) => {
                if (!element.classList.contains("hidden")) {
                    element.classList.add("hidden");
                };
            })

            buttonSection.classList.toggle("hidden");
            bottomRow.classList.toggle("hidden");
        });

        document.getElementById("notification-section")?.appendChild(notification);
    }

    /**
     * Let the user know that there were no notifications found
     */
    private informNoNotificationsFound(): void {
        document.getElementById("notification-section")?.appendChild(
            Object.assign(document.createElement("p"), {
                innerText: "You currently don't have any notifications.",
                id: "no-notifications-message"
            })
        );
    }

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
 *  Anonymous async function call
 */
(async (): Promise<void> => {
    await init();
})()
.catch(() => {});