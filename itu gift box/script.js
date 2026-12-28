// Personalize these three values for your sister.
const SISTER_NAME = "Sister";
const BIRTHDAY_ISO = "2026-12-29T00:00:00+05:30";
const FAMILY_MESSAGE = "May this new year bring you the same joy, kindness, and light that you bring into all our lives. We are so lucky to call you ours. May every wish find its way to you, today and always.";

const birthdayTime = new Date(BIRTHDAY_ISO).getTime();
const countdownStage = document.querySelector("#countdown-stage");
const cakeStage = document.querySelector("#cake-stage");
const wishStage = document.querySelector("#wish-stage");
const cutStage = document.querySelector("#cut-stage");
const celebrationStage = document.querySelector("#celebration-stage");
const cakeScene = document.querySelector("#cake-scene");
const knife = document.querySelector("#knife");
const ambientParticles = document.querySelector("#ambient-particles");
const announcer = document.querySelector("#live-announcer");

document.querySelectorAll("[data-sister-name]").forEach((node) => { node.textContent = SISTER_NAME; });
document.querySelector("#family-message").textContent = FAMILY_MESSAGE;

for (let index = 0; index < 34; index += 1) {
  const particle = document.createElement("i");
  particle.className = "ambient-particle";
  particle.style.left = `${Math.random() * 100}%`;
  particle.style.top = `${Math.random() * 100}%`;
  particle.style.setProperty("--duration", `${4 + Math.random() * 8}s`);
  particle.style.animationDelay = `${Math.random() * -8}s`;
  ambientParticles.append(particle);
}

let birthdayUnlocked = false;
let cakeFinished = false;
let candlesOut = false;
let hasCelebrated = false;
let micStream = null;
let audioContext = null;
let analyser = null;
let micFrame = 0;
let blowStart = 0;
let gestureStart = null;
let lastGestureAt = 0;
let knifePointer = null;
let knifeOrigin = null;
let knifePicked = false;
let musicTimer = null;
let musicContext = null;
let musicOn = false;

const pad = (value) => String(value).padStart(2, "0");

function updateCountdown() {
  const remaining = Math.max(0, birthdayTime - Date.now());
  const seconds = Math.floor(remaining / 1000);
  document.querySelector("#days").textContent = pad(Math.floor(seconds / 86400));
  document.querySelector("#hours").textContent = pad(Math.floor((seconds % 86400) / 3600));
  document.querySelector("#minutes").textContent = pad(Math.floor((seconds % 3600) / 60));
  document.querySelector("#seconds").textContent = pad(seconds % 60);
  if (remaining === 0 && !birthdayUnlocked) unlockBirthday();
}

function unlockBirthday() {
  birthdayUnlocked = true;
  document.querySelector("#countdown-note").textContent = "Midnight in India. Your birthday is here.";
  document.querySelector("#birthday-intro").classList.add("is-visible");
  document.querySelector("#countdown-title").innerHTML = "The moment\n<em>is finally here.</em>";
  announcer.textContent = `Happy Birthday, ${SISTER_NAME}!`;
  document.querySelector(".progress-step[data-progress='countdown']").classList.add("is-done");
}

function showStage(stage) {
  [countdownStage, cakeStage, wishStage, cutStage, celebrationStage].forEach((item) => { item.hidden = item !== stage && !((stage === cutStage || stage === wishStage) && item === cakeStage); });
  cakeStage.classList.toggle("cut-mode", stage === cutStage);
  cakeStage.classList.toggle("wish-mode", stage === wishStage);
  stage.classList.remove("is-active");
  void stage.offsetWidth;
  stage.classList.add("is-active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setProgress(current) {
  const steps = [...document.querySelectorAll(".progress-step")];
  const stageOrder = ["countdown", "cake", "wish", "cut"];
  const currentIndex = stageOrder.indexOf(current);
  steps.forEach((step, index) => {
    step.classList.toggle("is-current", index === currentIndex);
    step.classList.toggle("is-done", index < currentIndex || (current === "celebration" && index < steps.length));
  });
}

function enterCakeStage() {
  if (!birthdayUnlocked) return;
  setProgress("cake");
  showStage(cakeStage);
  if (cakeFinished) return;
  document.querySelector("#make-cake").focus({ preventScroll: true });
}

async function makeCake() {
  if (cakeFinished) return;
  const button = document.querySelector("#make-cake");
  button.disabled = true;
  const caption = document.querySelector("#assembly-caption");
  cakeStage.classList.add("is-making");
  caption.textContent = "First, a rich chocolate sponge...";
  await wait(900);
  cakeStage.classList.add("has-cream");
  caption.textContent = "A soft ribbon of vanilla cream...";
  await wait(900);
  cakeStage.classList.add("has-frosting");
  caption.textContent = "Now for a little rose-pink frosting...";
  await wait(1050);
  cakeStage.classList.add("has-fruit");
  caption.textContent = "Strawberries, cherries, and a little sparkle...";
  await wait(850);
  cakeStage.classList.add("has-candles");
  caption.textContent = "Five little wishes, ready to be made.";
  cakeFinished = true;
  setProgress("wish");
  await wait(1700);
  setProgress("wish");
  showStage(wishStage);
}

function wait(milliseconds) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

async function requestMicrophone() {
  const status = document.querySelector("#mic-status");
  if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
    status.textContent = "Microphone access isn't available here. Use the candle button or wave across the screen.";
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    audioContext = new AudioContext();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 1024;
    audioContext.createMediaStreamSource(micStream).connect(analyser);
    status.textContent = "Listening for a gentle blow...";
    blowStart = 0;
    detectBlow();
  } catch (error) {
    stopMicrophone();
    status.textContent = error.name === "NotAllowedError" ? "Microphone permission was declined. Wave or use the button instead." : "Couldn't start the microphone. Wave or use the button instead.";
  }
}

function detectBlow() {
  if (!analyser || candlesOut) return;
  const samples = new Uint8Array(analyser.fftSize);
  analyser.getByteTimeDomainData(samples);
  let total = 0;
  for (const sample of samples) {
    const amplitude = (sample - 128) / 128;
    total += amplitude * amplitude;
  }
  const volume = Math.sqrt(total / samples.length);
  if (volume > 0.105) {
    if (!blowStart) blowStart = performance.now();
    if (performance.now() - blowStart > 260) {
      extinguishCandles();
      return;
    }
  } else {
    blowStart = 0;
  }
  micFrame = requestAnimationFrame(detectBlow);
}

function stopMicrophone() {
  if (micFrame) cancelAnimationFrame(micFrame);
  micFrame = 0;
  if (micStream) micStream.getTracks().forEach((track) => track.stop());
  micStream = null;
  if (audioContext && audioContext.state !== "closed") audioContext.close();
  audioContext = null;
  analyser = null;
}

function extinguishCandles() {
  if (candlesOut) return;
  candlesOut = true;
  stopMicrophone();
  cakeStage.classList.add("is-blown");
  document.querySelector("#mic-status").textContent = "Wish made. The candles are out.";
  announcer.textContent = "The candles are out. The cake knife is ready.";
  window.setTimeout(() => {
    setProgress("cut");
    showStage(cutStage);
    knife.classList.add("is-visible");
    cakeStage.classList.add("is-knife-ready");
    document.querySelector("#cut-hint").setAttribute("aria-hidden", "false");
  }, 1050);
}

function trackWave(event) {
  if (!cakeFinished || candlesOut || wishStage.hidden) return;
  const point = { x: event.clientX, y: event.clientY, time: performance.now() };
  if (gestureStart && point.time - gestureStart.time < 1100) {
    const distance = Math.hypot(point.x - gestureStart.x, point.y - gestureStart.y);
    if (distance > Math.min(190, window.innerWidth * .43)) {
      lastGestureAt = point.time;
      extinguishCandles();
      gestureStart = null;
      return;
    }
  }
  if (!gestureStart || point.time - gestureStart.time > 1100) gestureStart = point;
}

function pointerPosition(event) {
  const rect = cakeScene.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
}

function placeKnife(x, y) {
  const rect = cakeScene.getBoundingClientRect();
  knife.style.left = `${x}px`;
  knife.style.top = `${y}px`;
  knife.style.transform = "translate(-50%, -50%) rotate(-25deg)";
  knife.style.setProperty("--scene-width", `${rect.width}px`);
}

function beginKnifeDrag(event) {
  if (!candlesOut || cutStage.classList.contains("is-sliced")) return;
  event.preventDefault();
  knifePicked = true;
  knifePointer = event.pointerId;
  knifeOrigin = pointerPosition(event);
  knife.classList.add("is-picked", "is-dragging");
  knife.setPointerCapture(event.pointerId);
  placeKnife(knifeOrigin.x, knifeOrigin.y);
}

function moveKnife(event) {
  if (!knifePicked || event.pointerId !== knifePointer) return;
  const point = pointerPosition(event);
  placeKnife(point.x, point.y);
  if (Math.hypot(point.x - knifeOrigin.x, point.y - knifeOrigin.y) > 46 && point.x > knifeOrigin.x + 28) {
    finishCakeCut();
  }
}

function endKnifeDrag(event) {
  if (event.pointerId !== knifePointer) return;
  knifePicked = false;
  knife.classList.remove("is-dragging");
  if (!cutStage.classList.contains("is-sliced")) {
    knife.style.removeProperty("left");
    knife.style.removeProperty("top");
    knife.style.removeProperty("transform");
  }
}

function finishCakeCut() {
  if (cutStage.classList.contains("is-sliced")) return;
  knifePicked = false;
  knife.classList.remove("is-dragging");
  cakeStage.classList.add("is-cut");
  cutStage.classList.add("is-sliced");
  document.querySelector("#cut-hint").textContent = "A slice, made just for you.";
  window.setTimeout(() => {
    cakeStage.classList.add("is-sliced");
    announcer.textContent = "The first slice is yours!";
    document.querySelector("#celebrate-button").focus({ preventScroll: true });
  }, 1550);
}

function createCelebration() {
  const effects = document.querySelector("#celebration-effects");
  effects.replaceChildren();
  const colors = ["#f0bfd0", "#e8c276", "#f8e8d5", "#b997cf", "#e77f90", "#9dc1a8"];
  for (let index = 0; index < 6; index += 1) {
    const firework = document.createElement("i");
    firework.className = "firework";
    firework.style.left = `${14 + index * 14}%`;
    firework.style.top = `${14 + (index % 2) * 15}%`;
    firework.style.setProperty("--spark-color", colors[(index + 1) % colors.length]);
    firework.style.setProperty("--delay", `${index * .31}s`);
    effects.append(firework);
  }
  for (let index = 0; index < 92; index += 1) {
    const piece = document.createElement("i");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.backgroundColor = colors[index % colors.length];
    piece.style.setProperty("--fall-time", `${4.2 + Math.random() * 5}s`);
    piece.style.setProperty("--delay", `${Math.random() * -8}s`);
    piece.style.setProperty("--sway", `${Math.round(Math.random() * 170 - 85)}px`);
    piece.style.transform = `rotate(${Math.random() * 90}deg)`;
    effects.append(piece);
  }
  const balloonColors = ["#d987aa", "#dbb765", "#b794c2", "#d87d80", "#86a88b", "#e8a1ad"];
  for (let index = 0; index < 9; index += 1) {
    const balloon = document.createElement("i");
    balloon.className = "balloon";
    balloon.style.left = `${3 + index * 11}%`;
    balloon.style.color = balloonColors[index % balloonColors.length];
    balloon.style.backgroundColor = balloonColors[index % balloonColors.length];
    balloon.style.setProperty("--rise-time", `${9 + Math.random() * 8}s`);
    balloon.style.setProperty("--delay", `${Math.random() * -12}s`);
    balloon.style.setProperty("--sway", `${Math.round(Math.random() * 80 - 40)}px`);
    effects.append(balloon);
  }
}

function startCelebration() {
  setProgress("celebration");
  showStage(celebrationStage);
  createCelebration();
  hasCelebrated = true;
  announcer.textContent = `Happy Birthday, ${SISTER_NAME}!`;
}

function replayCelebration() {
  createCelebration();
  const title = document.querySelector("#celebration-title");
  title.style.animation = "none";
  void title.offsetWidth;
  title.style.animation = "";
}

function toggleMusic() {
  const button = document.querySelector("#music-toggle");
  const label = document.querySelector("#music-label");
  if (musicOn) {
    window.clearInterval(musicTimer);
    musicTimer = null;
    if (musicContext && musicContext.state !== "closed") musicContext.close();
    musicContext = null;
    musicOn = false;
    label.textContent = "Music off";
    button.setAttribute("aria-label", "Turn birthday music on");
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) { label.textContent = "Music unavailable"; return; }
  musicContext = new AudioContextClass();
  musicOn = true;
  label.textContent = "Music on";
  button.setAttribute("aria-label", "Turn birthday music off");
  const melody = [523.25, 523.25, 587.33, 523.25, 698.46, 659.25, 523.25, 523.25, 587.33, 523.25, 783.99, 698.46];
  let noteIndex = 0;
  const playNote = () => {
    if (!musicContext || musicContext.state === "closed") return;
    const oscillator = musicContext.createOscillator();
    const gain = musicContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = melody[noteIndex % melody.length];
    gain.gain.setValueAtTime(.0001, musicContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.055, musicContext.currentTime + .025);
    gain.gain.exponentialRampToValueAtTime(.0001, musicContext.currentTime + .34);
    oscillator.connect(gain).connect(musicContext.destination);
    oscillator.start();
    oscillator.stop(musicContext.currentTime + .36);
    noteIndex += 1;
  };
  playNote();
  musicTimer = window.setInterval(playNote, 390);
}

document.querySelector("#begin-cake").addEventListener("click", enterCakeStage);
document.querySelector("#make-cake").addEventListener("click", makeCake);
document.querySelector("#mic-button").addEventListener("click", requestMicrophone);
document.querySelector("#blow-button").addEventListener("click", extinguishCandles);
document.querySelector("#celebrate-button").addEventListener("click", startCelebration);
document.querySelector("#replay-button").addEventListener("click", replayCelebration);
document.querySelector("#music-toggle").addEventListener("click", toggleMusic);
window.addEventListener("pointermove", trackWave);
knife.addEventListener("pointerdown", beginKnifeDrag);
knife.addEventListener("pointermove", moveKnife);
knife.addEventListener("pointerup", endKnifeDrag);
knife.addEventListener("pointercancel", endKnifeDrag);
knife.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && candlesOut) {
    event.preventDefault();
    finishCakeCut();
  }
});
window.addEventListener("pagehide", stopMicrophone);

updateCountdown();
window.setInterval(updateCountdown, 1000);
if (Date.now() >= birthdayTime) unlockBirthday();