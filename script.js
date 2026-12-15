const letterPaper = document.querySelector(".letter-peek");
const openButton = document.querySelector("#openButton");
const closeButton = document.querySelector("#closeButton");
const letterDialog = document.querySelector("#letterDialog");
const envelopeWrap = document.querySelector("#envelopeWrap");
const celebrateButton = document.querySelector("#celebrateButton");
const hugDialog = document.querySelector("#hugDialog");
const hugClose = document.querySelector("#hugClose");
const confettiLayer = document.querySelector("#confettiLayer");
const backsound = document.querySelector("#backsound");
const musicButton = document.querySelector("#musicButton");
const musicLabel = document.querySelector("#musicLabel");
const musicHint = document.querySelector("#musicHint");
const journeyDialog = document.querySelector("#journeyDialog");
const journeyOpenButton = document.querySelector("#journeyOpenButton");
const journeyCloseButton = document.querySelector("#journeyCloseButton");
const cakeSection = document.querySelector("#cakeSection");
const cakeButton = document.querySelector("#cakeButton");
const cakeHint = document.querySelector("#cakeHint");
const cakeWish = document.querySelector("#cakeWish");
const hugMessage = document.querySelector("#hugMessage");
const letterScene = document.querySelector("#letterScene");
const storyScene = document.querySelector("#storyScene");
const replayButton = document.querySelector("#replayButton");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// The timeline. Everything that starts by itself is timed here (milliseconds).
const WISH_MS = 4200; // "Happy Birthday" stays, then the envelope flies in
const CAKE_LEAVES_MS = 1300; // the cake fades while the envelope is in the air
const ENVELOPE_LANDS_MS = 3200; // matches love-fly-in in animations.css
const ENVELOPE_OPENS_MS = 1650;
const HUG_MS = 8000; // matches the hug animations
const HUG_HOLD_MS = 2000; // the finished hug stays a moment, then closes
const LETTER_HOLD_MS = 2000; // then the letter stays a moment, then closes
const LETTER_FOLDS_MS = 750; // the paper shrinks back, matches letter-fold
const ENVELOPE_CLOSES_MS = 1800; // paper in, flap down, seal on, short pause
const FADE_MS = 1000; // matches scene-out and dialog-out in animations.css

let hugTimer;
let letterTimer;
let isHugged = false;
let backsoundPlayRequest;

function updateMusicButton(isPlaying) {
  musicButton.setAttribute("aria-pressed", String(isPlaying));
  musicButton.setAttribute("aria-label", isPlaying ? "Jeda backsound" : "Putar backsound");
  musicLabel.textContent = isPlaying ? "Jeda lagu" : "Putar lagu";
}

async function playBacksound() {
  if (!backsound.paused) {
    return;
  }
  if (backsoundPlayRequest) {
    return backsoundPlayRequest;
  }

  backsoundPlayRequest = (async () => {
    try {
      await backsound.play();
      musicHint.textContent = "♫ Memutar lagu untukmu";
    } catch (error) {
      if (error.name === "NotAllowedError") {
        musicHint.textContent = "Ketuk tombol ♫ untuk memutar lagu";
        return;
      }
      musicHint.textContent = "Lagu belum bisa diputar. Periksa file backsound.mp3";
      console.error("Backsound could not be played:", error);
    } finally {
      backsoundPlayRequest = undefined;
    }
  })();

  return backsoundPlayRequest;
}

backsound.addEventListener("play", () => updateMusicButton(true));
backsound.addEventListener("pause", () => updateMusicButton(false));
musicButton.addEventListener("click", () => {
  if (backsound.paused) {
    playBacksound();
  } else {
    backsound.pause();
  }
});

playBacksound();

// Browsers block sound until the first tap, so that tap starts the song.
document.addEventListener("click", (event) => {
  if (!musicButton.contains(event.target)) {
    playBacksound();
  }
}, { once: true });

/* ---------- Scenes: cake > letter (with the hug) > story ---------- */

// With reduced motion there is nothing to wait for, only things to read.
function motionTime(milliseconds) {
  return reducedMotion.matches ? 0 : milliseconds;
}

function showScene(scene) {
  scene.hidden = false;
  window.scrollTo(0, 0);
  scene.focus({ preventScroll: true });
}

function fadeOutScene(scene, onHidden) {
  scene.classList.add("is-leaving");
  window.setTimeout(() => {
    scene.hidden = true;
    scene.classList.remove("is-leaving");
    onHidden?.();
  }, motionTime(FADE_MS));
}

// Fades a dialog out, then closes it. Its "close" event continues the story.
function fadeOutDialog(dialog, duration = FADE_MS) {
  if (!dialog.open || dialog.classList.contains("is-leaving")) {
    return;
  }
  dialog.classList.add("is-leaving");
  window.setTimeout(() => dialog.close(), motionTime(duration));
}

// The letter shrinks back to where its paper sticks out of the envelope.
function foldLetter() {
  if (letterDialog.classList.contains("is-leaving")) {
    return;
  }
  const from = letterDialog.getBoundingClientRect();
  const to = letterPaper.getBoundingClientRect();
  letterDialog.style.setProperty("--fold-x", `${to.left + to.width / 2 - (from.left + from.width / 2)}px`);
  letterDialog.style.setProperty("--fold-y", `${to.top + to.height / 2 - (from.top + from.height / 2)}px`);
  letterDialog.style.setProperty("--fold-scale", to.width / from.width);
  fadeOutDialog(letterDialog, LETTER_FOLDS_MS);
}

[letterDialog, hugDialog, journeyDialog].forEach((dialog) => {
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (dialog === letterDialog) {
      foldLetter();
    } else {
      fadeOutDialog(dialog);
    }
  });
  dialog.addEventListener("close", () => dialog.classList.remove("is-leaving"));
});

/* 1. The cake: blowing out the candles calls the envelope. */

cakeButton.addEventListener("click", () => {
  cakeSection.classList.add("is-blown");
  cakeButton.disabled = true;
  cakeHint.hidden = true;
  cakeWish.hidden = false;
  window.setTimeout(flyInEnvelope, WISH_MS);
});

function resetCake() {
  cakeSection.classList.remove("is-blown");
  cakeButton.disabled = false;
  cakeHint.hidden = false;
  cakeWish.hidden = true;
}

/* 2. The envelope flies in from above while the cake disappears. */

function flyInEnvelope() {
  letterScene.classList.add("is-arriving");
  showScene(letterScene);
  window.setTimeout(() => fadeOutScene(cakeSection, resetCake), motionTime(CAKE_LEAVES_MS));
  window.setTimeout(() => letterScene.classList.remove("is-arriving"), motionTime(ENVELOPE_LANDS_MS));
}

function openLetter() {
  if (envelopeWrap.matches(".is-open, .is-closing")) {
    return; // already moving
  }
  if (backsound.paused) {
    playBacksound();
  }
  envelopeWrap.classList.add("is-open");
  window.setTimeout(() => letterDialog.showModal(), motionTime(ENVELOPE_OPENS_MS));
}

openButton.addEventListener("click", openLetter);
envelopeWrap.addEventListener("click", openLetter);

closeButton.addEventListener("click", foldLetter);

// The envelope closes around the paper. Before the hug that is all, so the
// letter can be opened again. After the hug it fades out and our story follows.
letterDialog.addEventListener("close", () => {
  window.clearTimeout(letterTimer);
  envelopeWrap.classList.replace("is-open", "is-closing");
  window.setTimeout(() => {
    if (!isHugged) {
      envelopeWrap.classList.remove("is-closing");
      return;
    }
    isHugged = false;
    hugMessage.textContent = "";
    fadeOutScene(letterScene, () => {
      envelopeWrap.classList.remove("is-closing");
      showScene(storyScene);
    });
  }, motionTime(ENVELOPE_CLOSES_MS));
});

/* 3. The hug plays on top of the letter. */

celebrateButton.addEventListener("click", () => {
  if (hugDialog.open || letterDialog.classList.contains("is-leaving")) {
    return;
  }
  window.clearTimeout(letterTimer);
  hugDialog.showModal();
  hugDialog.classList.add("is-playing");
  hugTimer = window.setTimeout(() => fadeOutDialog(hugDialog), motionTime(HUG_MS) + HUG_HOLD_MS);
  if (!reducedMotion.matches) {
    dropConfetti();
  }
});

hugClose.addEventListener("click", () => fadeOutDialog(hugDialog));

hugDialog.addEventListener("close", () => {
  window.clearTimeout(hugTimer);
  hugDialog.classList.remove("is-playing");
  confettiLayer.replaceChildren();
  isHugged = true;
  hugMessage.textContent = "Peluk paling hangat sudah sampai. Semoga harimu indah! ♡";
  letterTimer = window.setTimeout(foldLetter, LETTER_HOLD_MS);
});

function dropConfetti() {
  const symbols = ["♡", "✿", "✦"];
  const colors = ["#bd7376", "#d4a16c", "#a67e9a", "#e2b9a5"];

  for (let index = 0; index < 34; index += 1) {
    const piece = document.createElement("span");
    const duration = 2.2 + Math.random() * 1.8;
    piece.className = "confetti";
    piece.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--confetti-color", colors[Math.floor(Math.random() * colors.length)]);
    piece.style.setProperty("--confetti-size", `${12 + Math.random() * 13}px`);
    piece.style.setProperty("--confetti-duration", `${duration}s`);
    piece.style.setProperty("--drift", `${Math.random() * 180 - 90}px`);
    piece.addEventListener("animationend", () => piece.remove());
    confettiLayer.append(piece);
  }
}

/* 4. Our story, and the way back to the start. */

journeyOpenButton.addEventListener("click", () => {
  journeyDialog.showModal();
});

journeyCloseButton.addEventListener("click", () => fadeOutDialog(journeyDialog));

journeyDialog.addEventListener("click", (event) => {
  if (event.target === journeyDialog) {
    fadeOutDialog(journeyDialog);
  }
});

replayButton.addEventListener("click", () => {
  if (!storyScene.classList.contains("is-leaving")) {
    fadeOutScene(storyScene, () => showScene(cakeSection));
  }
});
