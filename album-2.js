class CssAlbumRail {
    constructor(track, covers, initial, onSelect) {
        this.track = track;
        this.carousel = track.parentElement;
        this.scrubber = this.carousel.querySelector(".rail-scrubber");
        this.covers = covers;
        this.onSelect = onSelect;
        this.position = initial;
        this.selected = initial;
        this.frame = 0;
        this.recordRetractions = new Map();
        this.spinningCover = null;
        this.reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
        this.spreadNormalizer = 0.425 / Math.tanh(1.5);
        this.layout();
        new ResizeObserver(() => this.layout()).observe(track);
        this.bindGestures();
        covers.forEach(cover => {
            cover.querySelector(".cover-select").addEventListener("pointerleave", event => {
                if (event.pointerType === "touch") return;
                cover.removeAttribute("data-vinyl-peek-suppressed");
            });
        });
    }

    static easeBetween(start, end, value) {
        const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
        return t * t * (3 - 2 * t);
    }

    layout() {
        const width = window.frameElement?.parentElement.clientWidth || this.track.clientWidth;
        const widthRatio = 0.46 + 0.15 * CssAlbumRail.easeBetween(900, 360, width);
        const coverSize = Math.min(this.carousel.clientHeight * 0.51, this.track.clientHeight * 0.78, width * widthRatio);
        if (coverSize === this.coverSize) return;
        this.coverSize = coverSize;
        this.camera = Math.max(600, coverSize * 3.1);
        this.carousel.style.setProperty("--cover-size", `${coverSize}px`);
        this.draw(this.position);
    }

    wrap(offset) {
        const count = this.covers.length;
        const half = count / 2;
        return ((offset + half) % count + count) % count - half;
    }

    draw(position, notify = false) {
        this.position = position;
        const { easeBetween } = CssAlbumRail;
        const { camera, coverSize } = this;
        this.covers.forEach((cover, index) => {
            const relative = this.wrap(index - position);
            const distance = Math.abs(relative);
            const direction = Math.sign(relative);
            const spread = 0.575 * distance + this.spreadNormalizer * Math.tanh(1.5 * distance);
            const depth = Math.hypot(distance, 0.3) - 0.3;
            const centerSpacing = distance < 1 ? 18 * Math.sin(Math.PI * distance) ** 2 : 0;
            const x = direction * (58 * spread + centerSpacing);
            const y = 3.5 * spread * spread;
            const z = -0.47 * depth * coverSize;
            const scale = 1 - 0.1 * Math.tanh(1.2 * depth);
            const turn = 22 * Math.tanh(1.4 * relative);
            const tilt = direction * 6 * spread;
            const opening = -29.14 + 58.75 * easeBetween(0, 0.6, relative);
            const projectedOpening = opening * camera / (camera - z);
            cover.style.transform =
                `translate(-50%, -50%) perspective(${camera}px) translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, ${z.toFixed(2)}px) rotateY(${turn.toFixed(2)}deg) rotateZ(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
            cover.style.setProperty("--rail-playing-offset", `${projectedOpening.toFixed(3)}%`);
            cover.style.zIndex = 20 - Math.round(distance * 4);
            cover.style.setProperty("--rail-dim", (0.2 * easeBetween(0.2, 3.1, distance)).toFixed(3));
            cover.style.setProperty("--rail-edge", easeBetween(3.1, 3.5, distance).toFixed(3));
        });

        this.scrubber.style.setProperty("--rail-tick-offset", -(position * 3 % 1));
        if (notify) {
            const count = this.covers.length;
            const index = ((Math.round(position) % count) + count) % count;
            if (index !== this.selected) {
                this.selected = index;
                this.onSelect(index);
            }
        }
        this.openCenteredRecord();
    }

    stop() {
        cancelAnimationFrame(this.frame);
        this.track.removeAttribute("data-moving");
        clearTimeout(this.wheelTimer);
        this.wheelTimer = undefined;
        this.wheelTarget = undefined;
        this.scrubTarget = undefined;
    }

    goTo(index) {
        this.stop();
        this.selected = index;
        const nearest = Math.round(this.position);
        this.animate(nearest + this.wrap(index - nearest));
    }

    scrubTo(index) {
        const nearest = Math.round(this.position);
        const previous = this.scrubTarget ?? (nearest + this.wrap(this.selected - nearest));
        this.scrubTarget = previous + index - this.selected;
        this.selected = index;
        this.animate(this.scrubTarget);
    }

    bindScrubber(slider) {
        let gesture;
        const playButton = slider.parentElement.querySelector('[data-action="play"]');

        slider.addEventListener("pointerdown", event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.preventDefault();
            this.stop();
            slider.focus({ preventScroll: true });
            slider.setPointerCapture(event.pointerId);
            const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
            const tickPitch = parseFloat(getComputedStyle(slider).getPropertyValue("--rail-tick-pitch")) * rootSize;
            gesture = { id: event.pointerId, x: event.clientX, origin: this.position, step: 3 * tickPitch, moved: false };
        });

        slider.addEventListener("pointermove", event => {
            if (gesture?.id !== event.pointerId) return;
            const delta = gesture.x - event.clientX;
            if (!gesture.moved && Math.abs(delta) < 5) return;
            gesture.moved = true;
            this.track.setAttribute("data-moving", "");
            const position = gesture.origin + delta / gesture.step;
            cancelAnimationFrame(this.frame);
            this.frame = requestAnimationFrame(() => this.draw(position, true));
        });

        const endScrub = event => {
            if (gesture?.id !== event.pointerId) return;
            let target = this.position;
            if (event.type === "pointerup") {
                if (gesture.moved) target = gesture.origin + (gesture.x - event.clientX) / gesture.step;
                else {
                    const { left, width } = slider.getBoundingClientRect();
                    const offset = event.clientX - (left + width / 2);
                    const playRadius = playButton.getBoundingClientRect().width / 2;
                    const progress = (Math.abs(offset) - playRadius) / Math.max(1, width / 2 - playRadius);
                    const steps = Math.max(1, Math.ceil(Math.min(1, progress) * Math.floor(this.covers.length / 2)));
                    target = Math.round(gesture.origin) + Math.sign(offset) * steps;
                }
            }
            gesture = undefined;
            this.animate(Math.round(target), true);
        };
        slider.addEventListener("pointerup", endScrub);
        slider.addEventListener("pointercancel", endScrub);
        slider.addEventListener("lostpointercapture", endScrub);
    }

    clearRecordPeek() {
        this.peekCover?.removeAttribute("data-vinyl-peek");
        this.peekCover = null;
    }

    setSpinningCover(cover, { peek = false } = {}) {
        const previous = this.spinningCover;
        if (previous === cover) return;
        this.spinningCover = cover;

        if (previous) {
            if (peek) {
                this.peekCover = previous;
                previous.setAttribute("data-vinyl-peek", "");
            }
            if (!peek && previous.querySelector(".cover-select:hover")) {
                previous.setAttribute("data-vinyl-peek-suppressed", "");
            }
            previous.removeAttribute("data-vinyl-open");
            const duration = parseFloat(getComputedStyle(this.track).getPropertyValue("--rail-slide-duration"));
            const finish = () => {
                previous.removeAttribute("data-vinyl-spinning");
                this.recordRetractions.delete(previous);
            };
            if (this.reducedMotion.matches) finish();
            else this.recordRetractions.set(previous, setTimeout(finish, duration + 40));
        }

        if (cover) {
            this.clearRecordPeek();
            clearTimeout(this.recordRetractions.get(cover));
            this.recordRetractions.delete(cover);
            cover.setAttribute("data-vinyl-spinning", "");
        }
        this.openCenteredRecord();
    }

    openCenteredRecord() {
        const cover = this.spinningCover;
        if (!cover || cover.hasAttribute("data-vinyl-open")) return;
        const distance = this.wrap(this.covers.indexOf(cover) - this.position);
        if (Math.abs(distance) <= 0.15) cover.setAttribute("data-vinyl-open", "");
    }

    animate(target, notify = false) {
        cancelAnimationFrame(this.frame);
        const start = this.position;
        const distance = target - start;
        if (this.reducedMotion.matches || Math.abs(distance) < 0.001) {
            if (distance !== 0 || notify) this.draw(target, notify);
            this.track.removeAttribute("data-moving");
            return;
        }
        this.track.setAttribute("data-moving", "");
        const began = performance.now();
        const duration = Math.min(620, 330 + 95 * Math.abs(distance));
        const overshoot = Number.isInteger(target) ? 0.95 : 0;
        const frame = now => {
            const progress = Math.min(1, Math.max(0, (now - began) / duration));
            const remaining = progress - 1;
            const eased = 1 + (overshoot + 1) * remaining ** 3 + overshoot * remaining ** 2;
            this.draw(start + distance * eased, notify);
            if (progress < 1) this.frame = requestAnimationFrame(frame);
            else this.track.removeAttribute("data-moving");
        };
        this.frame = requestAnimationFrame(frame);
    }

    bindGestures() {
        this.track.addEventListener("pointerdown", event => {
            if (!event.isPrimary || event.button !== 0) return;
            this.stop();
            this.gesture = { id: event.pointerId, x: event.clientX, y: event.clientY,
                origin: this.position, lastX: event.clientX, lastTime: event.timeStamp, velocity: 0, moved: false };
        });

        this.track.addEventListener("pointermove", event => {
            const gesture = this.gesture;
            if (gesture?.id !== event.pointerId) return;
            const delta = event.clientX - gesture.x;
            if (!gesture.moved) {
                if (Math.abs(delta) < 8 || Math.abs(delta) <= Math.abs(event.clientY - gesture.y)) return;
                gesture.moved = true;
                this.track.setPointerCapture(event.pointerId);
                this.track.setAttribute("data-dragging", "");
                this.track.setAttribute("data-moving", "");
            }
            const step = Math.max(60, this.coverSize * 0.58);
            const elapsed = Math.max(12, event.timeStamp - gesture.lastTime);
            gesture.velocity = (gesture.lastX - event.clientX) / (elapsed * step);
            gesture.lastX = event.clientX;
            gesture.lastTime = event.timeStamp;
            const position = gesture.origin - delta / step;
            cancelAnimationFrame(this.frame);
            this.frame = requestAnimationFrame(() => this.draw(position, true));
        });

        const endDrag = event => {
            const gesture = this.gesture;
            if (gesture?.id !== event.pointerId) return;
            if (event.type === "lostpointercapture" && event.target !== this.track) return;
            this.gesture = undefined;
            this.track.removeAttribute("data-dragging");
            const step = Math.max(60, this.coverSize * 0.58);
            const released = gesture.moved && event.type === "pointerup";
            const position = released ? gesture.origin + (gesture.x - event.clientX) / step : this.position;
            const recent = event.timeStamp - gesture.lastTime < 110;
            const carry = released && recent && !this.reducedMotion.matches
                ? Math.max(-3, Math.min(3, gesture.velocity * 220)) : 0;
            this.animate(Math.round(position + carry), true);
        };
        this.track.addEventListener("pointerup", endDrag);
        this.track.addEventListener("pointercancel", endDrag);
        this.track.addEventListener("lostpointercapture", endDrag);

        this.track.addEventListener("wheel", event => {
            if (event.ctrlKey || this.gesture?.moved) return;
            const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
            if (!horizontal && document.documentElement.scrollHeight > window.innerHeight) return;
            event.preventDefault();
            this.scrubTarget = undefined;
            const delta = horizontal ? event.deltaX : event.deltaY;
            const distance = Math.max(-2.4, Math.min(2.4, delta * (event.deltaMode === 0 ? 1 : 16) / 100));
            clearTimeout(this.wheelTimer);
            const target = (this.wheelTarget ?? this.position) + distance;
            this.wheelTarget = target;
            this.animate(target, true);
            this.wheelTimer = setTimeout(() => {
                this.wheelTarget = undefined;
                this.animate(Math.round(target), true);
            }, 140);
        }, { passive: false });
    }
}
