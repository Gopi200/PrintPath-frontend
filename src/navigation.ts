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

    headElement.appendChild(linkElement);
}

/**
 * Show the navigation bar
 */
function showNavigationBar(): void {
    const navigationBar: HTMLElement = userIsAuthenticated() ? buildAuthenticatedNavigationBar() : buildDefaultNavigationBar();
    document.body.prepend(navigationBar);
}

/**
 * Check if the current user is authenticated
 */
function userIsAuthenticated(): boolean {
    //TODO: Add authentication check
    return false;
}

/**
 * Show the footer
 */
function showFooter(): void {
    const footer: HTMLElement = buildFooter();
    document.body.appendChild(footer);
}

/**
 * Build default navigation bar for all pages
 */
function buildDefaultNavigationBar(): HTMLElement {
    const navElement: HTMLElement = buildNavigationBarElement();

    const loginSection: HTMLElement = document.createElement("section");

    const loginAnchorElement: HTMLAnchorElement = document.createElement("a");
    loginAnchorElement.href = "/html/login.html";
    loginAnchorElement.target = "_self";
    loginAnchorElement.innerText = "Login";
    loginAnchorElement.className = "button";

    loginSection.appendChild(loginAnchorElement);

    navElement.appendChild(loginSection);

    return navElement;
}

/**
 * Build authenticated navigation bar for all pages
 */
function buildAuthenticatedNavigationBar(): HTMLElement {
    const navElement: HTMLElement = buildNavigationBarElement();

    return navElement;
}

/**
 * Build the navigation bar component
 */
function buildNavigationBarElement(): HTMLElement {
    const navElement: HTMLElement = document.createElement("nav");

    const imageSection: HTMLElement = document.createElement("section");

    const imageAnchorElement: HTMLAnchorElement = document.createElement("a");
    imageAnchorElement.href = "/html/index.html";
    imageAnchorElement.target = "_self";

    const imageElement: HTMLImageElement = document.createElement("img");
    imageElement.src = "/assets/logo_nobg.png";
    imageElement.width = 80;
    imageElement.height = 80;

    imageAnchorElement.appendChild(imageElement);
    imageSection.appendChild(imageAnchorElement);

    navElement.appendChild(imageSection);

    return navElement;
}

/**
 * Build footer for all pages
 */
function buildFooter(): HTMLElement {
    const footerElement: HTMLElement = document.createElement("footer");

    const imageSection: HTMLElement = document.createElement("section");
    imageSection.className = "image-section";

    const imageAnchorElement: HTMLAnchorElement = document.createElement("a");
    imageAnchorElement.href = "/html/index.html";
    imageAnchorElement.target = "_self";

    const imageElement: HTMLImageElement = document.createElement("img");
    imageElement.src = "/assets/logo_nobg.png";
    imageElement.width = 80;
    imageElement.height = 80;

    imageAnchorElement.appendChild(imageElement);
    imageSection.appendChild(imageAnchorElement);

    const copyrightText: HTMLParagraphElement = document.createElement("p");
    copyrightText.innerText = "Copyright ©";
    imageSection.appendChild(copyrightText);

    footerElement.appendChild(imageSection);

    const linkSection: HTMLElement = document.createElement("section");
    linkSection.className = "link-section";

    const footerLinkElements: {label: string, href: string}[] = [
        {"label": "Contact", "href": "#"},
        {"label": "FAQ", "href": "/html/faq.html"},
        {"label": "Terms & Conditions", "href": "/html/terms-and-conditions.html"},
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