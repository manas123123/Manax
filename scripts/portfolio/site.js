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
        const { type, items, placeholder } = sections[section];
        if (placeholder) {
            content.replaceChildren();
        } else {
            const panel = element("div", activeSection && "section-content-enter");
            panel.append(...renderSection[type](items));
            content.replaceChildren(panel);
        }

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
        content.closest(".section-panel").focus();
    }
}

function setMenuOpen(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.querySelector("span").textContent = open ? "−" : "+";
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
    if (mobile.matches && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
    }
});
mobile.addEventListener("change", () => setMenuOpen(false));
window.addEventListener("hashchange", showCurrentSection);
showCurrentSection();

const initialPreview = document.querySelector("[data-preview-active]");
const previewCorners = initialPreview.querySelector(".preview-corners");
const collagePreview = document.querySelector(".preview-collage");
const collageVideo = collagePreview.querySelector("video");
const collageMotion = matchMedia("(prefers-reduced-motion: reduce)");
const musicPreview = document.querySelector(".music-preview");
const musicTemplate = document.querySelector("#music-template");
const musicLinks = document.querySelector(".music-links");
let lastPreview = initialPreview;

function connectMusicEqualizer(carousel) {
    const audio = carousel.querySelector("audio");
    const bars = [...musicLinks.querySelectorAll(".music-equalizer i")];
    const volume = musicLinks.querySelector('input[type="range"]');
    volume.value = audio.volume;
    volume.addEventListener("input", () => { audio.volume = volume.valueAsNumber; });
    audio.addEventListener("volumechange", () => { volume.value = audio.volume; });
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    let levels;

    function draw() {
        const position = audio.currentTime * 4;
        const index = Math.min(Math.floor(position), levels.length / 4 - 1) * 4;
        bars.forEach((bar, band) => {
            const current = parseInt(levels[index + band], 16);
            const next = parseInt(levels[index + band + 4] ?? levels[index + band], 16);
            const level = current + (next - current) * (position % 1);
            bar.style.transform = `scaleY(${.08 + .92 * level / 15})`;
        });
        frame = requestAnimationFrame(draw);
    }

    function stopDrawing() {
        cancelAnimationFrame(frame);
        frame = undefined;
    }

    function startDrawing() {
        if (!levels || frame !== undefined || audio.paused || audio.ended || reducedMotion.matches) return;
        frame = requestAnimationFrame(draw);
    }

    reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) stopDrawing();
        else startDrawing();
    });

    function showPlaying() {
        if (audio.paused || audio.ended) return;
        const track = audio.getAttribute("src")?.split("/").pop()?.replace(/\.mp3$/, "");
        levels = musicLevels[track];
        musicLinks.style.setProperty("--music-accent", carousel.style.getPropertyValue("--rail-accent"));
        musicLinks.dataset.playback = "playing";
        startDrawing();
    }
    audio.addEventListener("play", showPlaying);
    audio.addEventListener("playing", showPlaying);
    audio.addEventListener("pause", () => {
        if (audio.paused && !audio.ended && musicLinks.dataset.playback === "playing") {
            stopDrawing();
            musicLinks.dataset.playback = "paused";
        }
    });
    for (const event of ["ended", "emptied", "error"]) {
        audio.addEventListener(event, () => {
            stopDrawing();
            delete musicLinks.dataset.playback;
        });
    }
}

for (const label of document.querySelectorAll("[data-preview], [data-section]")) {
    const preview = () => {
        if (lastPreview === label) return;
        lastPreview.removeAttribute("data-preview-active");
        label.setAttribute("data-preview-active", "");
        label.append(previewCorners);
        document.body.dataset.centerPreview = label.dataset.preview ?? label.dataset.section;
        const wasCollageVisible = !collagePreview.hidden;
        collagePreview.hidden = !label.hasAttribute("data-section");
        if (collagePreview.hidden) {
            collageVideo.pause();
        } else {
            collagePreview.setAttribute("aria-label", `${label.textContent.trim()} collage preview`);
            if (!wasCollageVisible && !collageMotion.matches) collageVideo.play().catch(() => {});
        }
        musicPreview.hidden = label.dataset.preview !== "music";
        if (!musicPreview.hidden && !musicPreview.firstElementChild) {
            musicPreview.append(musicTemplate.content.cloneNode(true));
            mountAlbumPlayer(musicPreview.firstElementChild);
            connectMusicEqualizer(musicPreview.firstElementChild);
        }
        lastPreview = label;
    };
    label.addEventListener("pointerenter", event => {
        if (event.pointerType !== "mouse") return;
        preview();
    });
    label.addEventListener("focus", preview);
    label.addEventListener("click", preview);
}

