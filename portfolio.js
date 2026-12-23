import { sections } from "./portfolio-data.js";

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-menu");
const sectionLinks = [...navigation.querySelectorAll("[data-section]")];
const title = document.querySelector("#section-title");
const content = document.querySelector("#section-content");
const mobile = matchMedia("(max-width: 48rem)");

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function timelineEntry(item) {
    const article = element("article", "entry");
    const heading = element("div");
    heading.append(
        element("h3", "", item.role ?? item.institution),
        element("p", "entry-subtitle", item.organization ?? item.degree),
    );
    const metadata = element("p", "entry-meta");
    metadata.append(element("span", "", item.dates));
    if (item.location) metadata.append(element("span", "", item.location));
    article.append(heading, metadata, element("p", "entry-description", item.description ?? item.details));
    return article;
}

function projectEntry(item) {
    const article = element("article", "project");
    let visual;
    if (item.image) {
        visual = element("img", "project-visual");
        visual.src = item.image;
        visual.alt = item.imageAlt;
        visual.loading = "lazy";
        visual.decoding = "async";
    } else {
        visual = element("div", "project-visual");
        visual.append(element("span", "", "Image placeholder"));
    }

    const technologies = element("ul");
    technologies.setAttribute("aria-label", "Technologies");
    technologies.append(...item.technologies.map(technology => element("li", "", technology)));

    const link = element(item.link ? "a" : "span", "project-link", item.link ? "View project ↗" : "Link placeholder");
    if (item.link) {
        link.href = item.link;
        link.setAttribute("aria-label", `View project: ${item.title}`);
    } else {
        link.setAttribute("data-placeholder", "");
    }
    article.append(visual, element("h3", "", item.title), element("p", "", item.description), technologies, link);
    return article;
}

const renderSection = {
    timeline(items) {
        return items.map(timelineEntry);
    },
    projects(items) {
        const grid = element("div", "project-grid");
        grid.append(...items.map(projectEntry));
        return [grid];
    },
};

let activeSection;
let focusSectionOnChange = false;

function showCurrentSection() {
    const requested = location.hash.slice(1);
    const section = Object.hasOwn(sections, requested) ? requested : "experience";
    if (section !== activeSection) {
        const { type, items } = sections[section];
        const panel = element("div", activeSection && "section-content-enter");
        panel.append(...renderSection[type](items));
        content.replaceChildren(panel);

        for (const link of sectionLinks) {
            if (link.dataset.section === section) {
                link.setAttribute("aria-current", "location");
                title.textContent = link.textContent;
            } else {
                link.removeAttribute("aria-current");
            }
        }
        activeSection = section;
    }

    if (focusSectionOnChange) {
        focusSectionOnChange = false;
        title.focus();
    }
}

function setMenuOpen(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.querySelector("span").textContent = open ? "−" : "+";
    if (!open) navigation.querySelectorAll("details[open]").forEach(details => { details.open = false; });
}

menuToggle.hidden = false;
menuToggle.addEventListener("click", () => setMenuOpen(menuToggle.getAttribute("aria-expanded") === "false"));
navigation.addEventListener("click", event => {
    if (!mobile.matches || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("[data-section]");
    if (!link) return;
    focusSectionOnChange = true;
    setMenuOpen(false);
    if (link.hash === location.hash) showCurrentSection();
});
document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const openPlaceholder = event.target.closest("details[open]");
    if (openPlaceholder) {
        openPlaceholder.open = false;
        openPlaceholder.querySelector("summary").focus();
    } else if (mobile.matches && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
    }
});
mobile.addEventListener("change", () => setMenuOpen(false));
window.addEventListener("hashchange", showCurrentSection);
showCurrentSection();

const cursor = document.querySelector(".site-cursor");
const finePointer = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
let cursorFrame = 0;
let pointerX, pointerY;

function resetCursor() {
    cancelAnimationFrame(cursorFrame);
    cursorFrame = 0;
    delete document.body.dataset.cursor;
}

document.addEventListener("pointermove", event => {
    if (!finePointer.matches || event.pointerType !== "mouse") return;
    const target = event.target.closest("a, button, summary, .project-visual, .project");
    if (!target) {
        if (document.body.dataset.cursor) resetCursor();
        return;
    }

    let state = "control";
    if (target.matches(".project-visual")) state = "image";
    else if (target.matches(".project")) state = "project";
    else if (target.closest(".site-header")) state = "navigation";
    if (document.body.dataset.cursor !== state) document.body.dataset.cursor = state;

    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!cursorFrame) {
        cursorFrame = requestAnimationFrame(() => {
            cursor.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
            cursorFrame = 0;
        });
    }
}, { passive: true });

document.documentElement.addEventListener("pointerleave", resetCursor);
window.addEventListener("blur", resetCursor);
finePointer.addEventListener("change", resetCursor);
