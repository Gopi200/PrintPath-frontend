/**
 * Initialize function for navigation bar and footer
 */
async function init(): Promise<void> {
    loadCssFile();

    await showNavigationBar();
    showFooter();
}

/**
 * Load CSS file into html file
 */
function loadCssFile(): void {
    const headElement: HTMLHeadElement = document.getElementsByTagName("head")[0];

    const linkElement: HTMLLinkElement = document.createElement("link");
    linkElement.href = "/css/navigation.css";
    linkElement.type = "text/css";
    linkElement.rel = "stylesheet";

    headElement.prepend(linkElement);
}

/**
 * Show the navigation bar
 */
async function showNavigationBar(): Promise<void> {
    const navigationBar: string | Node = await buildNavigationBar();
    document.body.prepend(navigationBar);
}

/**
 * Check if the current user is authenticated
 */
function userIsAuthenticated(): boolean {
    if (localStorage.getItem('authToken') != undefined) {
        return true
    } else {
        return false;
    }
}

/**
 * Show the footer
 */
function showFooter(): void {
    const footer: HTMLElement = buildFooter();
    document.body.appendChild(footer);
}

/**
 * Adds the login button to the navigation bar
 */
function addLoginToNavigationBar(navElement: HTMLElement): HTMLElement {
    const loginSection: HTMLElement = document.createElement("section");

    const loginAnchorElement: HTMLAnchorElement = document.createElement("a");
    loginAnchorElement.href = "/html/login";
    loginAnchorElement.target = "_self";
    loginAnchorElement.innerText = "Login";
    loginAnchorElement.id = "login-button";

    loginSection.appendChild(loginAnchorElement);
    navElement.appendChild(loginSection);

    return navElement;
}

function addShoppingCartToNavigationBar(navElement: HTMLElement): HTMLElement {
    const shoppingCart: HTMLAnchorElement = document.createElement("a");
    shoppingCart.href = "/html/shopping-cart";
    shoppingCart.target = "_self";
    shoppingCart.innerText = "";
    shoppingCart.id = "shopping-cart";

    const shoppingCartImage: HTMLImageElement = document.createElement("img");
    shoppingCartImage.src = "https://www.goodfreephotos.com/albums/vector-images/shopping-cart-vector-clipart.png";
    shoppingCartImage.width = 80;
    shoppingCartImage.height = 80;

    shoppingCart.appendChild(shoppingCartImage);
    navElement.appendChild(shoppingCart);

    return navElement
}

/**
 *  creates a dropdown for the profile picture
 */
function createDropdown(notifications: string): HTMLElement {
    const dropdownMenu: HTMLElement = document.createElement("ul");
    const logout: HTMLElement = document.createElement("li");
    logout.innerText = "log out";
    logout.id = "logout";


    // hier staan absolute paden om te voorkomen dat hij de input simpelweg toeveogd aan de bestaande url (hij bijv. naar html/user/notifications ipv html/notifications als je in html/user/settings zit)
    const dropdownItems: Array<string> = ["settings", "profile", "orders", `notifications ${notifications}`];
    const dropdownLinks: Array<string> = ["http://localhost:8080/html/user/settings", "http://localhost:8080/html/user/profile", "http://localhost:8080/html/user/order", "http://localhost:8080/html/notifications"]

    for (let i = 0; i < dropdownItems.length; i++) {
        createLink(dropdownMenu, dropdownItems[i], dropdownLinks[i]);
    }
    dropdownMenu.appendChild(logout);

    // als je op logout drukt, leegt de local storage (de browser weet niet meer wie je bent) en je wordt teruggenavigeerd naar de landingspagina, anders blijf je misschien op een gebruikerspecifieke pagina
    logout.addEventListener("click", function () {
        localStorage.clear()
        window.location.href = "/html";
    })

    dropdownMenu.classList.add("hidden");
    dropdownMenu.id = "dropdown";
    return dropdownMenu;
}

function createLink(parent: HTMLElement, name: string, href: string): void {
    const li: HTMLElement = document.createElement('li');
    const link: HTMLAnchorElement = document.createElement('a');
    link.href = href;
    link.innerText = name;

    li.appendChild(link)
    parent.appendChild(li);
}

async function getNotificationAmount(): Promise<string> {
    const response = await fetch('http://localhost:4001/notification-count', {
        method: "GET",
        headers: { "Authorization": localStorage.getItem("authToken")! },

    });
    const result: number = await response.json() as number;
    // geeft het resulterende nummer terug tussen haakjes
    if (result > 9) {
        return "(9+)";
    } else {
        return "(" + result + ")";
    }
}

/**
 * Adds CTA, chechkout and profile picture to the navigation bar
 */
async function addAuthenticatedSectionsToNavigationBar(navElement: HTMLElement): Promise<HTMLElement> {
    let notifications
    try {
        notifications = await getNotificationAmount();
        //TODO: hier moet nog de profielfoto opgehaald worden
    } catch {
        console.log("Failed to get user data");
    }
    if (notifications != null) {
        //TODO: Add CTA, Checkout, Profile picture (extra function for both checkout and profile picture ())
        const pfpSection: HTMLElement = document.createElement("section");
        pfpSection.className = 'pfp';

        const pfp: HTMLImageElement = document.createElement("img");
        pfp.id = 'pfp-image';
        pfp.src = `http://localhost:4001/images/${getUsername()}`;
        pfpSection.appendChild(pfp);
        navElement.appendChild(pfpSection);
        pfpSection.appendChild(createDropdown(notifications));
        pfpSection.addEventListener('click', function () {
            document.getElementById("dropdown")!.classList.toggle("hidden");
        })
        navElement = addShoppingCartToNavigationBar(navElement);
        navElement.appendChild(pfp);
    } else {
        navElement = addLoginToNavigationBar(navElement);
    }
    return navElement;
}

/**
 * @author Dewin van Zaanen
 */
function getUsername(): string | null {
    if (!localStorage.getItem('username')) {
        return null;
    }
    else {
        return localStorage.getItem('username');
    }
}

/**
 * Build the navigation bar element
 */
async function buildNavigationBar(): Promise<HTMLElement> {
    const headerElement: HTMLElement = document.createElement("header");
    let navElement: HTMLElement = document.createElement("nav");

    const imageAnchorElement: HTMLAnchorElement = document.createElement("a");
    imageAnchorElement.href = "/html/";
    imageAnchorElement.id = "nav-logo";
    imageAnchorElement.target = "_self";

    const imageElement: HTMLImageElement = document.createElement("img");
    imageElement.src = "/assets/logo_nobg.png";

    imageAnchorElement.appendChild(imageElement);

    navElement.appendChild(imageAnchorElement);

    if (userIsAuthenticated()) {
        // 'navElement =' weggehaald. nu werkt het. Anders niet. Ik denk dat dit komt omdat hiervoor alleen de variabele werd gedefinieerd maar niet aangeroepen. Nu wordt de functie wel aangeroepen (?)
        await addAuthenticatedSectionsToNavigationBar(navElement);
    } else {
        navElement = addLoginToNavigationBar(navElement);
    }

    headerElement.appendChild(navElement);

    return headerElement;
}

/**
 * Build footer for all pages
 */
function buildFooter(): HTMLElement {
    const footerElement: HTMLElement = document.createElement("footer");

    const imageSection: HTMLElement = document.createElement("section");
    imageSection.id = "footer-logo";

    const imageAnchorElement: HTMLAnchorElement = document.createElement("a");
    imageAnchorElement.href = "/html/";
    imageAnchorElement.target = "_self";

    const imageElement: HTMLImageElement = document.createElement("img");
    imageElement.src = "/assets/logo_nobg.png";

    imageAnchorElement.appendChild(imageElement);
    imageSection.appendChild(imageAnchorElement);

    const copyrightText: HTMLParagraphElement = document.createElement("p");
    copyrightText.innerText = "Copyright ©";
    imageSection.appendChild(copyrightText);

    footerElement.appendChild(imageSection);

    const linkSection: HTMLElement = document.createElement("section");
    linkSection.id = "link-section";

    const footerLinkElements: { label: string, href: string }[] = [
        { "label": "Contact", "href": "/html/contact-page" },
        { "label": "FAQ", "href": "/html/faq" },
        { "label": "Terms & Conditions", "href": "/html/terms-and-conditions" },
    ];

    footerLinkElements.forEach((element): void => {
        const footerLinkElement: HTMLAnchorElement = document.createElement("a");
        footerLinkElement.innerText = element.label;
        footerLinkElement.href = element.href;
        footerLinkElement.target = "_self";

        linkSection.appendChild(footerLinkElement);
    });

    footerElement.appendChild(linkSection);

    return footerElement;
}

(async (): Promise<void> => {
    await init();
})()
    .catch(() => { })
