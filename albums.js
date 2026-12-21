const carousel = document.querySelector(".album-carousel");
const coverTrack = carousel.querySelector(".cover-track");
const covers = [...carousel.querySelectorAll(".album-cover")];
const coverButtons = covers.map(cover => cover.querySelector(".cover-select"));
const controls = carousel.querySelector(".album-controls");
const playButton = controls.querySelector('[data-action="play"]');
const playIcon = playButton.querySelector(".album-icon");
const audio = carousel.querySelector("audio");
const status = carousel.querySelector(".album-status");
const middle = Math.floor(covers.length / 2);
let selected = middle;
let playing = false;
let playbackRequest = 0;
let drag;

function showCover(step) {
    selected = (selected + step + covers.length) % covers.length;
    updateBackground();
    covers.forEach((cover, index) => {
        const position = (index - selected + middle + covers.length) % covers.length - middle;
        cover.dataset.position = position;
        cover.setAttribute("aria-current", position === 0 ? "true" : "false");
        coverButtons[index].tabIndex = position === 0 ? 0 : -1;
    });
    status.textContent = `Cover ${selected + 1} of ${covers.length}`;
    selectTrack();
}

function updateBackground() {
    const color = covers[selected].dataset.background;
    const [red, green, blue] = color.slice(1).match(/../g).map(hex => {
        const channel = parseInt(hex, 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const light = red * 0.2126 + green * 0.7152 + blue * 0.0722 >= 0.179;

    document.body.style.setProperty("--album-stage", color);
    document.body.style.setProperty("--album-control-ink", light ? "black" : "white");
    document.body.style.setProperty("--album-control-tint", light ? "white" : "black");
}

function setPlaying(active) {
    playing = active;
    document.body.toggleAttribute("data-playing", playing);
    playButton.setAttribute("aria-label", playing ? "Pause track" : "Play track");
    playIcon.classList.toggle("pause", playing);
    playIcon.classList.toggle("play", !playing);
}

function selectTrack() {
    const track = covers[selected].dataset.track;
    if (audio.getAttribute("src") === track) return;
    audio.src = track;
    if (playing) playTrack();
}

function reportPlaybackError() {
    setPlaying(false);
    status.textContent = "This track could not be played.";
}

function playTrack() {
    const request = ++playbackRequest;
    setPlaying(true);
    audio.play().catch(error => {
        if (request === playbackRequest && playing && error.name !== "AbortError") {
            reportPlaybackError();
        }
    });
}

function togglePlayback() {
    if (!playing) {
        playTrack();
        return;
    }
    playbackRequest++;
    setPlaying(false);
    audio.pause();
}

updateBackground();
selectTrack();

audio.addEventListener("play", () => {
    if (!audio.paused) setPlaying(true);
});
audio.addEventListener("pause", () => {
    if (audio.paused && !audio.ended) setPlaying(false);
});
audio.addEventListener("ended", () => {
    if (playing && audio.ended) showCover(1);
});
audio.addEventListener("error", () => {
    if (audio.error && playing) reportPlaybackError();
});

controls.querySelector('[data-action="previous"]').addEventListener("click", () => showCover(-1));
controls.querySelector('[data-action="next"]').addEventListener("click", () => showCover(1));
playButton.addEventListener("click", togglePlayback);

coverTrack.addEventListener("click", event => {
    const button = event.target.closest(".cover-select");
    if (!button) return;
    const step = Number(button.closest(".album-cover").dataset.position);
    if (step === 0) return;
    showCover(step);
});

coverTrack.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {
        id: event.pointerId,
        anchorX: event.clientX,
        startY: event.clientY,
        stepWidth: Math.min(140, Math.max(60, covers[selected].offsetWidth * 0.32)),
        changedCover: false
    };
});

coverTrack.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const distance = event.clientX - drag.anchorX;
    if (!coverTrack.hasAttribute("data-dragging")) {
        if (Math.abs(distance) < 8 || Math.abs(distance) <= Math.abs(event.clientY - drag.startY)) return;
        coverTrack.setPointerCapture(event.pointerId);
        coverTrack.setAttribute("data-dragging", "");
    }

    const crossed = Math.trunc(distance / drag.stepWidth);
    if (crossed === 0) return;
    drag.anchorX += crossed * drag.stepWidth;
    drag.changedCover = true;
    showCover(-(crossed % covers.length));
});

function finishDrag(event) {
    if (drag?.id !== event.pointerId) return;
    if (event.type === "lostpointercapture" && event.target !== coverTrack) return;
    const distance = event.clientX - drag.anchorX;
    const changedCover = drag.changedCover;
    drag = undefined;
    const dragged = coverTrack.hasAttribute("data-dragging");
    coverTrack.removeAttribute("data-dragging");
    if (dragged && !changedCover && event.type === "pointerup" && Math.abs(distance) >= 36) {
        showCover(-Math.sign(distance));
    }
}

coverTrack.addEventListener("pointerup", finishDrag);
coverTrack.addEventListener("pointercancel", finishDrag);
coverTrack.addEventListener("lostpointercapture", finishDrag);

carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showCover(event.key === "ArrowLeft" ? -1 : 1);
        if (coverTrack.contains(event.target)) coverButtons[selected].focus({ preventScroll: true });
    }
});
