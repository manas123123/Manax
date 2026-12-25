function createAlbumCover(album) {
    const { id, title, artist, accent, alt } = album;
    const cover = document.createElement("li");
    cover.className = "album-cover";
    Object.assign(cover.dataset, {
        title, artist, accent, track: "assets/music/tracks/" + id + ".mp3",
    });

    const button = document.createElement("button");
    button.className = "cover-select";
    button.type = "button";
    button.setAttribute("aria-label", "Select " + title);
    const sleeve = new Image();
    sleeve.src = "assets/music/covers/" + id + ".jpg";
    sleeve.alt = alt;
    sleeve.draggable = false;
    button.append(sleeve);

    const record = document.createElement("span");
    record.className = "rail-vinyl";
    record.setAttribute("aria-hidden", "true");
    const disc = document.createElement("span");
    disc.className = "rail-vinyl-disc";
    const labelMount = document.createElement("span");
    labelMount.className = "rail-vinyl-label";
    const label = new Image();
    label.src = "assets/music/labels/" + id + ".webp";
    label.alt = "";
    label.decoding = "async";
    labelMount.append(label);
    disc.append(labelMount);
    record.append(disc);
    cover.append(button, record);
    return cover;
}

function mountAlbumPlayer(carousel) {
    const coverTrack = carousel.querySelector(".cover-track");
    const covers = albumCatalog.map(createAlbumCover);
    coverTrack.append(...covers);
    const coverButtons = covers.map(cover => cover.querySelector(".cover-select"));
    const controls = carousel.querySelector(".album-controls");
    const playButton = controls.querySelector('[data-action="play"]');
    const playIcon = playButton.querySelector(".album-icon");
    const audio = carousel.querySelector("audio");
    const status = carousel.querySelector(".album-status");
    const railPosition = carousel.querySelector(".rail-position");
    const railTitle = carousel.querySelector(".rail-title");
    const railArtist = carousel.querySelector(".rail-artist");
    const middle = Math.floor(covers.length / 2);
    let selected = middle;
    let playing = false;
    let playbackRequest = 0;

    function showCover(step, { fromRail = false, autoplay = false } = {}) {
        const next = (selected + step + covers.length) % covers.length;
        if (next === selected) return;
        if (fromRail) playScrollClick();
        if (playing && !autoplay) pauseTrack();
        railMotion.clearRecordPeek();
        selected = next;
        updateCoverSelection();
        updateRailPosition();
        selectTrack();
        if (!fromRail) railMotion.goTo(selected);
    }

    function updateCoverSelection() {
        covers.forEach((cover, index) => {
            const position = (index - selected + middle + covers.length) % covers.length - middle;
            cover.dataset.position = position;
            cover.setAttribute("aria-current", position === 0 ? "true" : "false");
            coverButtons[index].tabIndex = position === 0 ? 0 : -1;
        });
    }

    function updateRailPosition() {
        const { title, artist, accent } = covers[selected].dataset;
        const credit = `${title} by ${artist}`;
        railTitle.textContent = title;
        railArtist.textContent = artist;
        railPosition.value = selected;
        railPosition.setAttribute("aria-valuetext", credit);
        carousel.style.setProperty("--rail-accent", accent);
        status.textContent = credit;
    }

    function setPlaying(active, { peek = false } = {}) {
        playing = active;
        carousel.toggleAttribute("data-playing", playing);
        railMotion.setSpinningCover(playing ? covers[selected] : null, { peek });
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

    function togglePlayback({ peek = false } = {}) {
        railMotion.goTo(selected);
        if (!playing) {
            playTrack();
            return;
        }
        pauseTrack({ peek });
    }

    function pauseTrack({ peek = false } = {}) {
        playbackRequest++;
        setPlaying(false, { peek });
        audio.pause();
    }

    audio.addEventListener("play", () => {
        if (!audio.paused) setPlaying(true);
    });
    audio.addEventListener("pause", () => {
        if (audio.paused && !audio.ended) setPlaying(false);
    });
    audio.addEventListener("ended", () => {
        if (playing && audio.ended) showCover(1, { autoplay: true });
    });
    audio.addEventListener("error", () => {
        if (audio.error && playing) reportPlaybackError();
    });

    controls.querySelector('[data-action="previous"]').addEventListener("click", () => showCover(-1));
    controls.querySelector('[data-action="next"]').addEventListener("click", () => showCover(1));
    playButton.addEventListener("click", () => togglePlayback());

    coverTrack.addEventListener("click", event => {
        const button = event.target.closest(".cover-select");
        if (!button) return;
        const step = Number(button.closest(".album-cover").dataset.position);
        if (step !== 0) showCover(step);
        else togglePlayback({ peek: true });
    });

    carousel.addEventListener("keydown", (event) => {
        if (event.target === railPosition) return;
        if (event.target === carousel && event.key === "Enter") {
            event.preventDefault();
            togglePlayback();
            return;
        }
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            showCover(event.key === "ArrowLeft" ? -1 : 1);
            if (coverTrack.contains(event.target)) coverButtons[selected].focus({ preventScroll: true });
        }
    });

    railPosition.max = covers.length - 1;
    updateCoverSelection();
    updateRailPosition();
    selectTrack();
    const railMotion = new AlbumRail(coverTrack, covers, selected, index => showCover(index - selected, { fromRail: true }));
    railMotion.bindScrubber(railPosition);
    railPosition.addEventListener("input", () => {
        const index = Number(railPosition.value);
        railMotion.scrubTo(index);
        showCover(index - selected, { fromRail: true });
    });
}
