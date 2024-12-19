/**
 * Initialize function for navigation bar and footer
 */
function init(): void {
    loadCssFile();

    showNavigationBar();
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
function showNavigationBar(): void {
    const navigationBar: HTMLElement = buildNavigationBar();
    document.body.prepend(navigationBar);
}

/**
 * Check if the current user is authenticated
 */
function userIsAuthenticated(): boolean {
    if (localStorage.getItem('user') != undefined) {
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

/**
 *  creates a dropdown for the profile picture
 */
function createDropdown() {
    const dropdownMenu: HTMLElement = document.createElement("ul");

    // in het derde argument komt de link te zitten, maar die is nog leeg. Deze links heb ik namelijk nog niet
    createLink(dropdownMenu, "settings", "user/settings");
    createLink(dropdownMenu, "profile", "");
    createLink(dropdownMenu, "projects", "");
    createLink(dropdownMenu, "orders", "");
    createLink(dropdownMenu, "notifications", "");
    createLink(dropdownMenu, "starred projects", "");

    dropdownMenu.classList.add("hidden");
    dropdownMenu.id = "dropdown";
    return dropdownMenu;
}

function createLink(parent: HTMLElement, name: string, href: string) {
    const li: HTMLElement = document.createElement('li');
    li.innerHTML = `<a href='${href}'>${name}</a>`;
    parent.appendChild(li);
}

/**
 * Adds CTA, chechkout and profile picture to the navigation bar
 */
function addAuthenticatedSectionsToNavigationBar(navElement: HTMLElement): HTMLElement {
    //TODO: Add CTA, Checkout, Profile picture (extra function for both checkout and profile picture ())
    const pfp: HTMLElement = document.createElement("section");
    pfp.className = 'pfp';
    pfp.appendChild(createDropdown());
    pfp.addEventListener('click', function () {
        document.getElementById("dropdown")!.classList.toggle("hidden");
    })
    navElement.appendChild(pfp);
    return navElement;
}

/**
 * Build the navigation bar element
 */
function buildNavigationBar(): HTMLElement {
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
        navElement = addAuthenticatedSectionsToNavigationBar(navElement);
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

init();