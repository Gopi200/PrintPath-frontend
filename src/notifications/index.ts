import { RedirectError } from "../error.js";

/**
 * Enum for the notification status
 */
enum NotificationStatus {
    Unread = "unread",
    Read = "read",
    Archived = "archived"
};

/**
 * Enum for the notification type
 */
enum NotificationType {
    Project = "Project",
    Question = "Question"
};

/**
 * Interface for parsing the response from the backend
 */
interface NotificationData {
    name: string;
    link: string | null;
    description: string;
    status: NotificationStatus;
    type: NotificationType;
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
        const notifications: NotificationData[] | boolean = await this.getNotifications();

        if (notifications && typeof(notifications) == "object") {
            notifications.forEach((notification: NotificationData) => {
                this.createNotification(notification);
            });
        } else {
            this.informNoNotificationsFound();
        }
    }

    /**
     * Async function to get the notifications for the user
     */
    private async getNotifications(): Promise<NotificationData[] | boolean> {
        // TODO: Add Auth header
        const response: Response = await fetch('http://127.0.0.1:8080/notifications', {method: "GET"});

        if (response.status === 200) {
            return await response.json() as NotificationData[];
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

        notification.appendChild(
            Object.assign(document.createElement("h2"), {
                innerText: notificationData.name,
                className: "notification-name"
            })
        );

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
}

/**
 *  Anonymous async function call
 */
(async (): Promise<void> => {
    await init();
})()
.catch(() => {});