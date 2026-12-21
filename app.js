const song = document.querySelector(".song");
const play = document.querySelector(".play");
const playIcon = play.querySelector("img");
const outline = document.querySelector(".moving-outline circle");
const video = document.querySelector(".vid-container video");
const soundButtons = document.querySelectorAll(".sound-picker button");
const timeButtons = document.querySelectorAll(".time-select button");
const timeDisplay = document.querySelector(".time-display");
const outlineLength = outline.getTotalLength();

let duration = 600; // seconds
let elapsed = 0; // seconds already played in this session
let startedAt = null; // when the current run began, or null while paused
let ticker = null;

outline.style.strokeDasharray = outlineLength;

const elapsedNow = () => elapsed + (startedAt === null ? 0 : (Date.now() - startedAt) / 1000);

const formatTime = (seconds) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const render = () => {
  const done = Math.min(elapsedNow(), duration);
  timeDisplay.textContent = formatTime(duration - done);
  outline.style.strokeDashoffset = outlineLength * (1 - done / duration);
  const playing = startedAt !== null;
  playIcon.src = playing ? "./svg/pause.svg" : "./svg/play.svg";
  play.setAttribute("aria-label", playing ? "Pause" : "Play");
  timeButtons.forEach((b) => b.classList.toggle("selected", Number(b.dataset.time) === duration));
};

const pause = () => {
  elapsed = elapsedNow();
  startedAt = null;
  clearInterval(ticker);
  song.pause();
  video.pause();
  render();
};

const reset = () => {
  pause();
  elapsed = 0;
  song.currentTime = 0;
  render();
};

const tick = () => (elapsedNow() >= duration ? reset() : render());

const start = () => {
  if (startedAt === null) {
    startedAt = Date.now();
    ticker = setInterval(tick, 250);
  }
  song.play().catch(pause);
  video.play().catch(() => {});
  render();
};

play.addEventListener("click", () => (startedAt === null ? start() : pause()));

soundButtons.forEach((button) =>
  button.addEventListener("click", () => {
    song.src = button.dataset.sound;
    video.src = button.dataset.video;
    start();
  })
);

timeButtons.forEach((button) =>
  button.addEventListener("click", () => {
    duration = Number(button.dataset.time);
    elapsed = 0;
    if (startedAt !== null) startedAt = Date.now();
    render();
  })
);

render();
