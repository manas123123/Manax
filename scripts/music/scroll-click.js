const previewClick = new Audio("assets/music/scroll-click.wav");
previewClick.preload = "auto";
previewClick.volume = 0.19;
const clickContext = window.AudioContext ? new AudioContext() : null;
let clickBuffer;
if (clickContext) {
    const unlockClick = () => clickContext.resume().catch(() => {});
    window.addEventListener("pointerdown", unlockClick, { once: true });
    window.addEventListener("pointerup", unlockClick, { once: true });
    window.addEventListener("keydown", unlockClick, { once: true });
    fetch("assets/music/scroll-click.wav")
        .then(response => response.arrayBuffer())
        .then(bytes => clickContext.decodeAudioData(bytes))
        .then(buffer => { clickBuffer = buffer; })
        .catch(() => {});
}

function playScrollClick() {
    if (clickBuffer && clickContext.state === "running") {
        const source = clickContext.createBufferSource();
        const gain = clickContext.createGain();
        source.buffer = clickBuffer;
        gain.gain.value = previewClick.volume;
        source.connect(gain).connect(clickContext.destination);
        source.start();
    } else {
        previewClick.currentTime = 0;
        previewClick.play().catch(() => {});
    }
}
