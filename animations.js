/* Romantic animation layer: scroll reveals, floating hearts and dust, bursts,
   the letter, the hug, and the cake's confetti. Works alongside script.js and
   does not change its behaviour. */

(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches) {
    return;
  }

  const random = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const page = document.querySelector(".page");
  const envelopeWrap = document.querySelector("#envelopeWrap");
  const seal = document.querySelector(".seal");
  const openButton = document.querySelector("#openButton");
  const letterDialog = document.querySelector("#letterDialog");
  const hugDialog = document.querySelector("#hugDialog");
  const hugHearts = document.querySelector("#hugHearts");
  const journeyDialog = document.querySelector("#journeyDialog");
  const journeyOpenButton = document.querySelector("#journeyOpenButton");
  const musicButton = document.querySelector("#musicButton");
  const celebrateButton = document.querySelector("#celebrateButton");
  const cakeButton = document.querySelector("#cakeButton");

  const isSmallScreen = window.matchMedia("(max-width: 700px)").matches;

  // Every listener below uses this signal, so leaving the page removes them all.
  const teardown = new AbortController();
  const { signal } = teardown;
  const observers = [];

  const ROSE_COLORS = ["#bd7376", "#d4a16c", "#a95763", "#e2b9a5", "#c98483"];
  const DUST_COLORS = ["#f7bcc4", "#d9c3ee", "#ffe0b5"];
  const CONFETTI_COLORS = ["#bd7376", "#f2b5b8", "#c9b3dc", "#e8c08f", "#fff3ea", "#a95763"];
  const HUG_COLORS = ["#ffe1da", "#ffb7bd", "#fff3ea", "#f6909e", "#ffd2a8"];

  /* Hug timeline, matching section 7 of animations.css. */
  const HUG_HEARTS_START_MS = 2400;
  const HUG_HEART_COUNT = 40;
  const HUG_HEART_GAP_MS = 110;
  const HUG_PETAL_COUNT = 26;

  function makeSpan(className, text, vars) {
    const span = document.createElement("span");
    if (className) {
      span.className = className;
    }
    span.textContent = text;
    for (const [name, value] of Object.entries(vars)) {
      span.style.setProperty(name, value);
    }
    return span;
  }

  function removeWhenDone(node) {
    node.addEventListener("animationend", () => node.remove(), { once: true });
    return node;
  }

  /* ---------- Reveal on scroll ---------- */

  let isFirstReveal = true;

  const revealObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting);
      // What is already on screen at the start waits for the page to settle.
      const baseDelay = isFirstReveal ? 250 : 0;
      isFirstReveal = false;
      visible.forEach(({ target }, index) => {
        target.style.setProperty("--reveal-delay", `${baseDelay + index * 130}ms`);
        target.classList.add("is-revealed");
        revealObserver.unobserve(target);
      });
    },
    { threshold: 0.15 },
  );
  observers.push(revealObserver);

  function revealOnScroll(element, effect = "rise") {
    element.dataset.reveal = effect;
    element.classList.add("will-reveal");
    revealObserver.observe(element);
  }

  function setUpReveals() {
    revealOnScroll(document.querySelector(".journey-launch"), "scale");
    revealOnScroll(document.querySelector("#replayButton"));
    revealOnScroll(cakeButton, "scale");
    revealOnScroll(document.querySelector(".footer"));

    const memories = journeyDialog.querySelectorAll(".journey-item");
    memories.forEach((memory) => revealOnScroll(memory, "focus"));
    // Closing the dialog resets the memories, so they play again next time.
    journeyDialog.addEventListener(
      "close",
      () => {
        memories.forEach((memory) => {
          memory.classList.remove("is-revealed");
          revealObserver.observe(memory);
        });
      },
      { signal },
    );
  }

  /* ---------- Hearts, dust and sparkles behind the page ---------- */

  function createFloatingLayer({ hearts, dust, sparks }) {
    const layer = document.createElement("div");
    layer.className = "love-float";
    layer.setAttribute("aria-hidden", "true");

    for (let index = 0; index < hearts; index += 1) {
      const duration = random(12, 22);
      layer.append(
        makeSpan("", pick(["♥", "♡", "✿"]), {
          "--x": `${random(0, 100)}%`,
          "--size": `${random(12, 28)}px`,
          "--color": pick(ROSE_COLORS),
          "--alpha": random(0.25, 0.55).toFixed(2),
          "--sway": `${random(-70, 70)}px`,
          "--duration": `${duration}s`,
          "--delay": `${-random(0, duration)}s`,
        }),
      );
    }
    for (let index = 0; index < dust + sparks; index += 1) {
      const isDust = index < dust;
      const duration = random(4, 9);
      layer.append(
        makeSpan(isDust ? "love-dust" : "love-spark", isDust ? "" : "✦", {
          "--x": `${random(2, 98)}%`,
          "--y": `${random(4, 96)}%`,
          "--size": `${isDust ? random(8, 20) : random(8, 15)}px`,
          "--color": pick(DUST_COLORS),
          "--alpha": random(0.5, 0.9).toFixed(2),
          "--sway": `${random(-24, 24)}px`,
          "--duration": `${duration}s`,
          "--delay": `${-random(0, duration)}s`,
        }),
      );
    }
    document.querySelector(".ambient").after(layer);
  }

  /* ---------- Twinkles around the envelope ---------- */

  function createTwinkles() {
    const spots = [
      ["-14%", "8%", "14px", "0s"],
      ["104%", "18%", "11px", "0.7s"],
      ["-6%", "78%", "10px", "1.3s"],
      ["98%", "82%", "15px", "0.4s"],
      ["46%", "-16%", "12px", "1s"],
    ];
    for (const [x, y, size, delay] of spots) {
      const twinkle = makeSpan("love-twinkle", "✦", { "--x": x, "--y": y, "--size": size, "--delay": delay });
      twinkle.setAttribute("aria-hidden", "true");
      envelopeWrap.append(twinkle);
    }
  }

  /* ---------- Heart bursts ---------- */

  const burstLayer = document.createElement("div");
  burstLayer.className = "love-burst";
  burstLayer.setAttribute("aria-hidden", "true");
  document.body.append(burstLayer);

  function burst(x, y, count, symbols = ["♥", "♡"], colors = ROSE_COLORS) {
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + random(-0.3, 0.3);
      const distance = random(45, 110);
      burstLayer.append(
        removeWhenDone(
          makeSpan("", pick(symbols), {
            "--x": `${x}px`,
            "--y": `${y}px`,
            "--dx": `${Math.cos(angle) * distance}px`,
            "--dy": `${Math.sin(angle) * distance - 25}px`,
            "--rot": `${random(-45, 45)}deg`,
            "--size": `${random(13, 26)}px`,
            "--color": pick(colors),
          }),
        ),
      );
    }
  }

  function centerOf(element) {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, box };
  }

  // Sparkles fly off the edges of a button when the mouse enters it.
  function sparkleOnHover(button) {
    button.addEventListener(
      "pointerenter",
      (event) => {
        if (event.pointerType !== "mouse") {
          return;
        }
        const { box } = centerOf(button);
        for (const [x, y] of [[0.04, 0.1], [0.96, 0.15], [0.9, 0.95]]) {
          burst(box.left + box.width * x, box.top + box.height * y, 2, ["✦"], ["#d4a16c", "#c3a6dc", "#e59aa2"]);
        }
      },
      { signal },
    );
  }

  sparkleOnHover(openButton);
  sparkleOnHover(journeyOpenButton);

  musicButton.addEventListener("click", () => {
    const { x, y } = centerOf(musicButton);
    burst(x, y, 6, ["♪", "♫", "♡"]);
  }, { signal });

  // A tap anywhere on the page (not on a button) sends up a few hearts.
  page.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button, a, dialog, .envelope-wrap")) {
      return;
    }
    burst(event.clientX, event.clientY, 7);
  }, { signal });

  // Opening the letter: hearts burst out of the wax seal, once per opening.
  let letterIsOpening = false;
  [openButton, envelopeWrap].forEach((opener) => opener.addEventListener("click", () => {
    if (letterIsOpening) {
      return;
    }
    letterIsOpening = true;
    const { x, y } = centerOf(seal);
    burst(x, y, 16);
  }, { signal }));
  letterDialog.addEventListener("close", () => {
    letterIsOpening = false;
  }, { signal });

  /* ---------- Hearts rising inside the letter ---------- */

  const letterHearts = document.createElement("div");
  letterHearts.className = "letter-hearts";
  letterHearts.setAttribute("aria-hidden", "true");
  letterDialog.prepend(letterHearts);

  function fillLetterHearts() {
    letterHearts.replaceChildren();
    for (let index = 0; index < 14; index += 1) {
      letterHearts.append(
        makeSpan("", pick(["♥", "♡", "✿"]), {
          "--x": `${random(4, 92)}%`,
          "--size": `${random(12, 22)}px`,
          "--color": pick(ROSE_COLORS),
          "--drift": `${random(-40, 40)}px`,
          "--rot": `${random(-30, 30)}deg`,
          "--duration": `${random(2.8, 4.4)}s`,
          "--delay": `${random(0.2, 1.6)}s`,
        }),
      );
    }
  }

  /* ---------- Letter: grows out of the envelope, then types itself ---------- */

  const letterContent = letterDialog.querySelector(".letter-content");
  const letterPaper = document.querySelector(".letter-peek");
  const TYPE_TARGETS = ".letter-kicker, #letterTitle, .letter-content > p";
  const TYPE_START_MS = 750; // after the letter has finished growing
  const TITLE_CHAR_MS = 45;
  const TEXT_CHAR_MS = 14;
  const PAUSE_AFTER = { ",": 100, ".": 200, "!": 200 };
  const typedChars = [];

  // Wrap every visible character in a span, keeping the original markup
  // (<em>, <br>, nested spans) and grouping letters by word.
  function splitIntoChars(element, chars) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.trim()) {
        textNodes.push(walker.currentNode);
      }
    }
    for (const node of textNodes) {
      const fragment = document.createDocumentFragment();
      for (const part of node.textContent.replace(/\s+/g, " ").split(/( )/)) {
        if (part === " " || part === "") {
          fragment.append(part);
          continue;
        }
        const word = document.createElement("span");
        word.className = "love-word";
        for (const char of part) {
          const charSpan = document.createElement("span");
          charSpan.className = "love-char";
          charSpan.textContent = char;
          word.append(charSpan);
          chars.push({ span: charSpan, isTitle: Boolean(element.closest("h2")) });
        }
        fragment.append(word);
      }
      node.replaceWith(fragment);
    }
  }

  letterContent.querySelectorAll(TYPE_TARGETS).forEach((element) => splitIntoChars(element, typedChars));

  function scheduleTyping() {
    let time = TYPE_START_MS;
    for (const { span, isTitle } of typedChars) {
      span.style.setProperty("--d", `${time}ms`);
      time += (isTitle ? TITLE_CHAR_MS : TEXT_CHAR_MS) + (PAUSE_AFTER[span.textContent] || 0);
    }
    letterContent.style.setProperty("--after-typing", `${time + 200}ms`);
  }

  function growFromEnvelope() {
    const from = letterPaper.getBoundingClientRect();
    const to = letterDialog.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const scale = Math.max(from.width / to.width, 0.15);
    letterDialog.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.5 },
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
      ],
      { duration: 700, easing: "cubic-bezier(0.2, 0.75, 0.2, 1)" },
    );
  }

  // A tap on the letter shows the rest of the text at once.
  letterContent.addEventListener("click", (event) => {
    if (!event.target.closest("button")) {
      letterContent.classList.add("is-typed");
    }
  }, { signal });

  // After the hug the letter is shown whole.
  celebrateButton.addEventListener("click", () => letterContent.classList.add("is-typed"), { signal });

  // On short screens the hug button sits below the fold: bring it into view
  // when it appears.
  celebrateButton.addEventListener("animationstart", () => {
    letterDialog.scrollTo({ top: letterDialog.scrollHeight, behavior: "smooth" });
  }, { signal });

  // script.js calls showModal(); watch the `open` attribute to react to it.
  const letterObserver = new MutationObserver(() => {
    if (!letterDialog.open) {
      return;
    }
    letterContent.classList.remove("is-typed");
    scheduleTyping();
    growFromEnvelope();
    fillLetterHearts();
  });
  letterObserver.observe(letterDialog, { attributes: true, attributeFilter: ["open"] });
  observers.push(letterObserver);

  /* ---------- Heart rain and petals during the hug ---------- */

  let hugTimers = [];

  function stopHugEffects() {
    hugTimers.forEach((timer) => window.clearTimeout(timer));
    hugTimers = [];
    hugHearts.replaceChildren();
  }

  function spawnRisingHeart() {
    hugHearts.append(
      removeWhenDone(
        makeSpan("love-rise-heart", pick(["♥", "♥", "♡"]), {
          "--x": `${random(25, 75)}%`,
          "--drift": `${random(-120, 120)}px`,
          "--rot": `${random(-35, 35)}deg`,
          "--size": `${random(16, 38)}px`,
          "--duration": `${random(2.6, 4.4)}s`,
          "--color": pick(HUG_COLORS),
        }),
      ),
    );
  }

  function spawnPetal() {
    hugHearts.append(
      removeWhenDone(
        makeSpan("love-petal", "", {
          "--x": `${random(0, 100)}%`,
          "--size": `${random(10, 18)}px`,
          "--drift": `${random(-90, 90)}px`,
          "--rot": `${random(180, 540)}deg`,
          "--duration": `${random(4, 6.5)}s`,
        }),
      ),
    );
  }

  const hugObserver = new MutationObserver(() => {
    if (!hugDialog.open) {
      return;
    }
    stopHugEffects();
    for (let index = 0; index < HUG_HEART_COUNT; index += 1) {
      hugTimers.push(window.setTimeout(spawnRisingHeart, HUG_HEARTS_START_MS + index * HUG_HEART_GAP_MS));
    }
    for (let index = 0; index < HUG_PETAL_COUNT; index += 1) {
      hugTimers.push(window.setTimeout(spawnPetal, HUG_HEARTS_START_MS + random(0, 3500)));
    }
  });
  hugObserver.observe(hugDialog, { attributes: true, attributeFilter: ["open"] });
  observers.push(hugObserver);

  hugDialog.addEventListener("close", stopHugEffects, { signal });

  /* ---------- Confetti for the birthday cake ---------- */

  const CONFETTI_AFTER_MS = 650; // once the last candle is out
  const CONFETTI_LIFE_S = 4.5;
  let confettiTimer;
  let confettiFrame;
  let confettiCanvas;

  function stopConfetti() {
    window.clearTimeout(confettiTimer);
    window.cancelAnimationFrame(confettiFrame);
    confettiCanvas?.remove();
    confettiCanvas = undefined;
  }

  function drawPiece(context, { x, y, angle, flip, size, color, isHeart }) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(Math.cos(flip), 1); // paper turning over as it falls
    context.fillStyle = color;
    if (isHeart) {
      context.beginPath();
      context.moveTo(0, size * 0.6);
      context.bezierCurveTo(-size * 1.1, -size * 0.2, -size * 0.6, -size, 0, -size * 0.4);
      context.bezierCurveTo(size * 0.6, -size, size * 1.1, -size * 0.2, 0, size * 0.6);
      context.fill();
    } else {
      context.fillRect(-size / 2, -size / 3, size, size * 0.62);
    }
    context.restore();
  }

  // One canvas, one animation loop; both are gone when the confetti has fallen.
  function launchConfetti(x, y) {
    stopConfetti();
    const width = window.innerWidth;
    const height = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas = document.createElement("canvas");
    confettiCanvas.className = "love-confetti";
    confettiCanvas.setAttribute("aria-hidden", "true");
    confettiCanvas.width = width * ratio;
    confettiCanvas.height = height * ratio;
    document.body.append(confettiCanvas);
    const context = confettiCanvas.getContext("2d");
    context.scale(ratio, ratio);

    const pieces = Array.from({ length: isSmallScreen ? 70 : 130 }, () => {
      const direction = -Math.PI / 2 + random(-0.95, 0.95);
      const speed = random(0.5, 1.45) * Math.min(height, 900);
      return {
        x,
        y,
        vx: Math.cos(direction) * speed,
        vy: Math.sin(direction) * speed,
        angle: random(0, Math.PI * 2),
        spin: random(-4, 4),
        flip: random(0, Math.PI * 2),
        flipSpeed: random(3, 9),
        size: random(7, 13),
        color: pick(CONFETTI_COLORS),
        isHeart: Math.random() < 0.4,
      };
    });

    let elapsed = 0;
    let previous;
    function frame(now) {
      const step = Math.min((now - (previous ?? now)) / 1000, 0.04);
      previous = now;
      elapsed += step;
      if (elapsed >= CONFETTI_LIFE_S) {
        stopConfetti();
        return;
      }
      const drag = Math.exp(-1.7 * step);
      context.clearRect(0, 0, width, height);
      context.globalAlpha = Math.min(1, CONFETTI_LIFE_S - elapsed);
      for (const piece of pieces) {
        piece.vx *= drag;
        piece.vy = piece.vy * drag + 420 * step;
        piece.x += piece.vx * step;
        piece.y += piece.vy * step;
        piece.angle += piece.spin * step;
        piece.flip += piece.flipSpeed * step;
        drawPiece(context, piece);
      }
      confettiFrame = window.requestAnimationFrame(frame);
    }
    confettiFrame = window.requestAnimationFrame(frame);
  }

  cakeButton.addEventListener("click", () => {
    stopConfetti();
    confettiTimer = window.setTimeout(() => {
      const { x, box } = centerOf(cakeButton);
      launchConfetti(x, box.top + box.height * 0.2);
    }, CONFETTI_AFTER_MS);
  }, { signal });

  /* ---------- Start ---------- */


  createFloatingLayer(isSmallScreen ? { hearts: 10, dust: 8, sparks: 4 } : { hearts: 18, dust: 16, sparks: 8 });
  createTwinkles();
  setUpReveals();

  // Clean up when the page is really left (not when the browser caches it).
  window.addEventListener("pagehide", (event) => {
    if (event.persisted) {
      return;
    }
    teardown.abort();
    observers.forEach((observer) => observer.disconnect());
    stopHugEffects();
    stopConfetti();
  }, { signal });
})();
