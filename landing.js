// Set this to null when the real download flow goes live.
const prelaunchRedirect = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
if (prelaunchRedirect) {
  document
    .querySelectorAll('a[href="#download"]')
    .forEach((link) => {
      link.href = prelaunchRedirect;
    });
}

const dialog = document.querySelector("dialog[aria-labelledby=install-title]");
document.querySelectorAll("[data-install]").forEach((button) => {
  button.onclick = () => {
    if (prelaunchRedirect) return location.assign(prelaunchRedirect);
    const ios = button.dataset.install === "ios";
    dialog.querySelector("h3").textContent = ios
      ? "Studyversal for iOS"
      : "Studyversal for Mac";
    dialog.querySelector("#availability").textContent = ios
      ? "The App Store download isn’t available yet."
      : "The Mac installer isn’t available yet.";
    dialog.showModal();
  };
});
dialog.onclick = (event) => {
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (
    event.clientX < left ||
    event.clientX > right ||
    event.clientY < top ||
    event.clientY > bottom
  )
    dialog.close();
};

const buttons = [...document.querySelectorAll(".tools button")];
const examples = document.querySelectorAll("article");
buttons.forEach((button, index) => {
  button.onclick = () => {
    buttons.forEach((item, i) => {
      item.setAttribute("aria-pressed", i === index);
      examples[i].hidden = i !== index;
    });
  };
});
const zoom = document.querySelector("#zoom");
document.querySelectorAll(".capture").forEach((button) => {
  button.onclick = () => {
    const screen = button.querySelector("img");
    const image = zoom.querySelector("img");
    image.src = screen.src;
    image.alt = screen.alt;
    zoom.showModal();
    zoom.scrollTo(0, 0);
  };
});
zoom.onclick = (event) => {
  if (event.target === zoom) zoom.close();
};

const sampleCards = [
  [
    "What does the minus sign in <em>F = −kx</em> mean?",
    "The force points <strong>back to equilibrium</strong>, against the displacement.",
  ],
  [
    "What is the period of a mass on a spring?",
    "<em>T = 2π√(m/k)</em><br>It depends on the mass and the stiffness of the spring.",
  ],
];
let current = 0;
const reveal = document.querySelector(".answer");
const ratings = document.querySelector(".ratings");
const back = document.querySelector(".back");
function showAnswer(shown) {
  reveal.hidden = shown;
  ratings.hidden = back.hidden = !shown;
}
reveal.onclick = () => showAnswer(true);
ratings.querySelectorAll("button").forEach((button) => {
  button.onclick = () => {
    current = (current + 1) % sampleCards.length;
    document.querySelector(".front").innerHTML = sampleCards[current][0];
    back.innerHTML = sampleCards[current][1];
    document.querySelector(".deck small").textContent =
      sampleCards.length - current;
    document.querySelector(".deck i").classList.toggle("half", current === 1);
    showAnswer(false);
  };
});
const choices = document.querySelectorAll(".choices button");
choices.forEach((choice) => {
  choice.onclick = () => {
    choices.forEach((item) =>
      item.setAttribute("aria-pressed", item === choice),
    );
    document.querySelector("#feedback").textContent = choice.hasAttribute(
      "data-correct",
    )
      ? "Correct. The period scales with √L, so four times the length doubles the period to 4 seconds."
      : "Try again. The period scales with the square root of length. What is √4?";
  };
});

// Each logo moves from the hero into its provider link.
const scene = document.querySelector(".scene");

const motion = matchMedia("(prefers-reduced-motion: reduce)");
if (scene && matchMedia("(hover: hover)").matches) {
  const hero = document.querySelector(".hero");
  hero.addEventListener("pointermove", (e) => {
    if (motion.matches) return;
    const rect = scene.getBoundingClientRect();
    const x = Math.max(
      -1,
      Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2),
    );
    const y = Math.max(
      -1,
      Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2),
    );
    scene.style.setProperty("--px", x.toFixed(3));
    scene.style.setProperty("--py", y.toFixed(3));
  });
  hero.addEventListener("pointerleave", () => {
    scene.style.setProperty("--px", "0");
    scene.style.setProperty("--py", "0");
  });
}
const tiles = [...document.querySelectorAll(".tile")];
const poses = [
  [0.19, 0.11, -16, 0.168],
  [0.52, 0.081, 12, 0.116],
  [1.015, 0.795, -12, 0.112],
];
const tilePhysics = [
  { delay: 0.0, dur: 0.84, arcX: -46, liftY: -44, tumble: -190, rock: 12 },
  { delay: 0.07, dur: 0.85, arcX: 34, liftY: -56, tumble: 170, rock: -10 },
  { delay: 0.14, dur: 0.86, arcX: 48, liftY: -34, tumble: -155, rock: 11 },
];
let paths, travel, start, frame, departure;
let smoothTileP = motion.matches ? 1 : 0;
function measure() {
  cancelAnimationFrame(frame);
  const box = {
    left: scene.getBoundingClientRect().left,
    top: scene.offsetParent.offsetTop + scene.offsetTop - scrollY,
    width: scene.offsetWidth,
  };
  start = box.top + scrollY;
  departure = Math.max(0, start - innerHeight * 0.35);
  const destination =
    document.querySelector(".providers").getBoundingClientRect().top + scrollY;
  travel = Math.max(220, destination - innerHeight * 0.58 - departure);
  paths = tiles.map((tile, i) => {
    const slot = tile.parentElement.getBoundingClientRect();
    const [x, y, angle, size] = poses[i];
    return {
      x: box.left + box.width * x - slot.left - slot.width / 2,
      y: box.top + box.width * y - slot.top - slot.height / 2,
      scale: (box.width * size) / slot.width,
      angle,
    };
  });
  smoothTileP = motion.matches
    ? 1
    : Math.min(1, Math.max(0, (scrollY - departure) / travel));
  render(performance.now());
}
function render(time = 0) {
  frame = 0;
  const targetP = motion.matches
    ? 1
    : Math.min(1, Math.max(0, (scrollY - departure) / travel));
  if (motion.matches) {
    smoothTileP = 1;
  } else {
    smoothTileP += (targetP - smoothTileP) * 0.18;
    if (Math.abs(targetP - smoothTileP) < 0.0005) smoothTileP = targetP;
  }

  tiles.forEach((tile, i) => {
    const { x, y, scale, angle } = paths[i];
    const ph = tilePhysics[i];
    const t = Math.min(1, Math.max(0, (smoothTileP - ph.delay) / ph.dur));

    if (t >= 1) {
      tile.style.transform = "";
      return;
    }

    const drift = Math.sin(time / 1300 + i * 2);
    if (t <= 0) {
      tile.style.transform = `translate(${x.toFixed(2)}px, ${(y + drift * 6).toFixed(2)}px)
        rotate(${(angle + drift * 3).toFixed(2)}deg)
        scale(${scale.toFixed(4)})`;
      return;
    }

    const landAt = 0.78;
    if (t < landAt) {
      // Parabolic gravity drop with upward release pop + mid-air tumble
      const f = t / landAt;
      const easeOut = 1 - Math.pow(1 - f, 3);
      const gravY = f * f * (1.85 - 0.85 * f); // accelerates under gravity
      const remX = 1 - easeOut;
      const remY = 1 - gravY;
      const curX = x * remX + Math.sin(f * Math.PI) * ph.arcX;
      const curY =
        (y + drift * 6 * (1 - f)) * remY + Math.sin(f * Math.PI) * ph.liftY;
      const curRot =
        angle * (1 - f) +
        ph.tumble * Math.sin(f * Math.PI) +
        ph.rock * f * f;
      const curScale = 1 + (scale - 1) * (1 - easeOut);
      tile.style.transform = `translate(${curX.toFixed(2)}px, ${curY.toFixed(2)}px)
        rotate(${curRot.toFixed(2)}deg)
        scale(${curScale.toFixed(4)})`;
    } else {
      // Tactile landing stumble, damped bounce + squash/stretch settle
      const b = (t - landAt) / (1 - landAt);
      const decay = Math.exp(-b * 3.1);
      const bounceY = -Math.abs(Math.sin(b * Math.PI * 2)) * decay * 28;
      const stumbleX = Math.sin(b * Math.PI * 2) * decay * ph.rock * 0.85;
      const rot = Math.cos(b * Math.PI * 2.5) * Math.exp(-b * 3.4) * ph.rock;
      const impact = Math.sin(b * Math.PI * 3) * Math.exp(-b * 5.2);
      const sx = 1 + impact * 0.08;
      const sy = 1 - impact * 0.08;
      tile.style.transform = `translate(${stumbleX.toFixed(2)}px, ${bounceY.toFixed(2)}px)
        rotate(${rot.toFixed(2)}deg)
        scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }
  });

  const needsLoop =
    Math.abs(targetP - smoothTileP) > 0.0005 ||
    (smoothTileP < 1 && scrollY + innerHeight > start);
  if (needsLoop) frame = requestAnimationFrame(render);
}
addEventListener(
  "scroll",
  () => {
    if (!frame) frame = requestAnimationFrame(render);
  },
  { passive: true },
);
motion.addEventListener("change", measure);
new ResizeObserver(measure).observe(document.querySelector(".hero"));
addEventListener("resize", measure);
document.fonts.ready.then(measure);

// Global top scroll progress hairline
const scrollRail = document.querySelector("#scroll-rail");
if (scrollRail) {
  const updateRail = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollRail.style.transform = `scaleX(${pct.toFixed(4)})`;
  };
  addEventListener("scroll", updateRail, { passive: true });
  addEventListener("resize", updateRail);
  updateRail();
}

// Smooth scroll-reveal observer for sections
const revealEls = [...document.querySelectorAll("[data-reveal]")];
if (revealEls.length) {
  const revObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.dataset.reveal = "in";
          revObs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.14 },
  );
  revealEls.forEach((el) => revObs.observe(el));
}

// Pure Scroll-Driven 60fps PDF-to-chat walkthrough (with end-dwell leeway + chapter jump-scroll).
function pdfWalkthrough() {
  const track = document.querySelector("#lesson-track");
  const stage = document.querySelector("#pdf-demo");
  if (!track || !stage) return;
  const appEl = stage.querySelector(".demo-app");
  const marqueeEl = stage.querySelector(".sl-marquee");
  const diagramEl = stage.querySelector(".sl-diagram-wrap");
  const askHitEl = stage.querySelector(".ask-hit");
  const sendEl = stage.querySelector(".dc-send");
  const cursor = document.querySelector("#demo-cursor");
  const typedEl = document.querySelector("#dc-typed");
  const titleEl = document.querySelector("#dc-title");
  const caption = document.querySelector("#description");
  const chapters = [...document.querySelectorAll(".chapters button")];
  const bars = chapters.map((b) => b.querySelector(".ch-bar i"));

  const promptText = "Why does the red arrow point left?";
  const duration = 10.4;
  // Animation completes by 82% of scroll track; final 18% is breathing dwell time
  const activeSpan = 0.82;
  const ranges = [
    [0, 2.55],
    [2.55, 5.8],
    [5.8, duration],
  ];

  let currentT = motion.matches ? duration : 0;
  let targetT = currentT;
  let inView = false;

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const smooth = (t, a, b) => {
    const x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const lerp = (a, b, p) => a + (b - a) * p;

  function relRect(el) {
    const root = appEl.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return {
      left: r.left - root.left,
      top: r.top - root.top,
      right: r.right - root.left,
      bottom: r.bottom - root.top,
      cx: r.left - root.left + r.width / 2,
      cy: r.top - root.top + r.height / 2,
    };
  }

  function placeCursor(x, y, press = false) {
    const cw = cursor.offsetWidth || 16;
    const tx = x - cw * (2 / 24);
    const ty = y - cw * (2 / 24);
    cursor.style.transform = `translate(${tx}px, ${ty}px) scale(${press ? 0.88 : 1})`;
  }

  function scrollTime() {
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    const p = clamp(-rect.top / scrollable);
    return clamp(p / activeSpan) * duration;
  }

  function draw(t) {
    const time = clamp(t / duration) * duration;

    const drag = smooth(time, 0.35, 1.2);
    const marqueeOn = time >= 0.35 && time < 2.5;
    const askShow = time >= 1.2 && time < 2.5;
    const askPress = time >= 2.2 && time < 2.5;
    stage.dataset.marquee = marqueeOn ? "on" : "";
    stage.dataset.ask = askShow ? "show" : "";
    stage.dataset.askPress = askPress ? "on" : "";
    marqueeEl.style.transform = `scale(${marqueeOn ? drag : 0})`;

    stage.dataset.chat = time >= 2.5 ? "open" : "";

    const sent = time >= 5.75;
    const typing = time >= 3.15 && !sent;
    const sendPress = time >= 5.5 && time < 5.75;
    stage.dataset.typing = typing ? "yes" : "";
    stage.dataset.sent = sent ? "yes" : "";
    stage.dataset.sendPress = sendPress ? "on" : "";

    if (typing) {
      const progress = clamp((time - 3.15) / 1.8);
      typedEl.textContent = promptText.slice(
        0,
        Math.round(progress * promptText.length),
      );
    } else {
      typedEl.textContent = "";
    }

    titleEl.textContent = sent
      ? "Why does the red arrow point left? ⌄"
      : "New chat ⌄";

    stage.dataset.reply =
      time >= 8.15 ? "3" : time >= 7.35 ? "2" : time >= 6.55 ? "1" : "";
    stage.dataset.highlight = time >= 6.7 && time <= 9.6 ? "force" : "";

    if (motion.matches) {
      cursor.style.opacity = "0";
    } else if (time >= 0.1 && time < 2.5) {
      const box = relRect(diagramEl);
      const inset = appEl.offsetWidth * 0.004;
      const x0 = box.left + inset;
      const y0 = box.top + inset;
      const x1 = box.right - inset;
      const y1 = box.bottom - inset;
      const ask = relRect(askHitEl);

      cursor.style.opacity = "1";
      if (time < 0.35) {
        const entry = smooth(time, 0.1, 0.35);
        placeCursor(lerp(x0 + 28, x0, entry), lerp(y0 - 20, y0, entry));
      } else if (time < 1.2) {
        placeCursor(lerp(x0, x1, drag), lerp(y0, y1, drag));
      } else {
        const toAsk = smooth(time, 1.35, 2.1);
        placeCursor(lerp(x1, ask.cx, toAsk), lerp(y1, ask.cy, toAsk), askPress);
      }
    } else if (time >= 4.95 && time < 5.75) {
      const send = relRect(sendEl);
      const toSend = smooth(time, 4.95, 5.45);
      cursor.style.opacity = "1";
      placeCursor(
        lerp(send.cx - 48, send.cx, toSend),
        lerp(send.cy - 24, send.cy, toSend),
        sendPress,
      );
    } else {
      cursor.style.opacity = "0";
    }

    const active = time < ranges[0][1] ? 0 : time < ranges[1][1] ? 1 : 2;
    chapters.forEach((b, i) => {
      b.setAttribute("aria-pressed", i === active);
      const [start, end] = ranges[i];
      const fill =
        i < active ? 1 : i > active ? 0 : clamp((time - start) / (end - start));
      bars[i].style.transform = `scaleX(${fill})`;
    });

    caption.textContent =
      time < 1.2
        ? "Draw a box around the diagram."
        : time < 2.5
          ? "Click Ask to attach the diagram directly to chat."
          : time < 5.75
            ? "The chat opens beside your slide with the cropped figure in context."
            : "Studyversal reads your lecture note and explains the exact diagram.";
  }

  function loop() {
    if (!motion.matches) {
      targetT = scrollTime();
      currentT += (targetT - currentT) * 0.14;
      if (Math.abs(targetT - currentT) < 0.004) currentT = targetT;
    }
    if (inView) draw(currentT);
    requestAnimationFrame(loop);
  }

  // Clicking a chapter smoothly scrolls to that beat on the track
  const chapterTargets = [0.16, 0.44, 0.8];
  chapters.forEach((btn, i) => {
    btn.onclick = () => {
      const top = track.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: top + scrollable * chapterTargets[i],
        behavior: "smooth",
      });
    };
  });

  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView) draw(currentT);
    },
    { threshold: [0, 0.05] },
  ).observe(track);

  draw(currentT);
  requestAnimationFrame(loop);
}
pdfWalkthrough();

// Animated "From lecture to exam day." tab previews (each starts cleanly when active & visible).
function workflowAnimations() {
  const section = document.querySelector("#practice");
  if (!section) return;
  const stages = [...section.querySelectorAll(".mini-stage")];
  const tabBtns = [...section.querySelectorAll(".tools button")];
  const fcQ = document.querySelector("#ms-fc-q");
  const fcA = document.querySelector("#ms-fc-a");
  const fcLeft = document.querySelector("#ms-fc-left");
  const todoTime = document.querySelector("#ms-todo-time");

  let activeIdx = 0;
  let sectionVisible = false;
  let timers = [];

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  function resetStage(stage) {
    delete stage.dataset.step;
    delete stage.dataset.revealed;
    delete stage.dataset.press;
  }

  function runActive() {
    clearTimers();
    const stage = stages[activeIdx];
    if (!stage) return;
    resetStage(stage);
    const kind = stage.dataset.mini;

    if (motion.matches) {
      if (kind === "notes") stage.dataset.step = "2";
      if (kind === "cards") {
        stage.dataset.revealed = "yes";
        stage.dataset.step = "1";
      }
      if (kind === "chat") stage.dataset.step = "4";
      if (kind === "today") {
        stage.dataset.step = "2";
        todoTime.textContent = "All done · 2 min cards";
      }
      return;
    }

    if (kind === "notes") {
      const slideNum = document.querySelector("#ms-slide-num");
      if (slideNum) slideNum.textContent = "1 of 3";
      at(550, () => {
        stage.dataset.step = "1";
      });
      at(2200, () => {
        stage.dataset.step = "2";
        if (slideNum) slideNum.textContent = "3 of 3";
      });
      at(6400, () => runActive());
    } else if (kind === "cards") {
      fcQ.innerHTML = "What does the minus sign in <em>F = −kx</em> mean?";
      fcA.innerHTML =
        "The force points <strong>back to equilibrium</strong>, against the displacement.";
      fcLeft.textContent = "2 left";
      at(1100, () => (stage.dataset.revealed = "yes"));
      at(2900, () => (stage.dataset.press = "good"));
      at(3250, () => {
        delete stage.dataset.press;
        delete stage.dataset.revealed;
        stage.dataset.step = "2";
        fcQ.innerHTML = "What is the period of a mass on a spring?";
        fcA.innerHTML =
          "<em>T = 2π√(m/k)</em>. It depends on mass and spring stiffness.";
        fcLeft.textContent = "1 left";
      });
      at(4400, () => (stage.dataset.revealed = "yes"));
      at(7400, () => runActive());
    } else if (kind === "chat") {
      at(400, () => (stage.dataset.step = "1"));
      at(1350, () => (stage.dataset.step = "2"));
      at(2500, () => (stage.dataset.step = "3"));
      at(3700, () => (stage.dataset.step = "4"));
      at(7600, () => runActive());
    } else if (kind === "today") {
      todoTime.textContent = "1 h 40, 1 h 42 with cards";
      at(1000, () => {
        stage.dataset.step = "1";
        todoTime.textContent = "1 h 00, 1 h 02 with cards";
      });
      at(2700, () => {
        stage.dataset.step = "2";
        todoTime.textContent = "All done · 2 min cards";
      });
      at(6000, () => runActive());
    }
  }

  tabBtns.forEach((btn, i) => {
    btn.addEventListener("click", () => {
      activeIdx = i;
      if (sectionVisible) runActive();
    });
  });

  // Direct interactivity for Flashcards & Today tabs
  const fcShowBtn = document.querySelector("#ms-fc-show");
  const fcRates = document.querySelector("#ms-fc-rates");
  if (fcShowBtn && fcRates) {
    fcShowBtn.onclick = () => {
      clearTimers();
      stages[1].dataset.revealed = "yes";
    };
    fcRates.querySelectorAll("button").forEach((b) => {
      b.onclick = () => {
        clearTimers();
        const isSecond = stages[1].dataset.step === "2";
        delete stages[1].dataset.revealed;
        stages[1].dataset.step = isSecond ? "1" : "2";
        fcQ.innerHTML = isSecond
          ? "What does the minus sign in <em>F = −kx</em> mean?"
          : "What is the period of a mass on a spring?";
        fcA.innerHTML = isSecond
          ? "The force points <strong>back to equilibrium</strong>, against the displacement."
          : "<em>T = 2π√(m/k)</em>. It depends on mass and spring stiffness.";
        fcLeft.textContent = isSecond ? "2 left" : "1 left";
      };
    });
  }
  section.querySelectorAll(".ms-todo-row").forEach((row) => {
    row.onclick = () => {
      clearTimers();
      const s = stages[3];
      const cur = Number(s.dataset.step || 0);
      const next = cur >= 2 ? 0 : cur + 1;
      if (next === 0) delete s.dataset.step;
      else s.dataset.step = String(next);
      todoTime.textContent =
        next === 0
          ? "1 h 40, 1 h 42 with cards"
          : next === 1
            ? "1 h 00, 1 h 02 with cards"
            : "All done · 2 min cards";
    };
  });

  new IntersectionObserver(
    ([entry]) => {
      sectionVisible = entry.intersectionRatio >= 0.3;
      if (sectionVisible) runActive();
      else clearTimers();
    },
    { threshold: [0, 0.3] },
  ).observe(section);
}
workflowAnimations();

// Pure Scroll-Driven 60fps iPad Apple Pencil Live Ink Sync (with end-dwell leeway).
function ipadLiveSync() {
  const track = document.querySelector("#ipad-track");
  const stage = document.querySelector("#ipad-demo");
  if (!track || !stage) return;

  const s1 = [...stage.querySelectorAll(".s1")];
  const s2 = [...stage.querySelectorAll(".s2")];
  const s3 = [...stage.querySelectorAll(".s3")];

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const prog = (p, a, b) => clamp((p - a) / (b - a));

  let currentP = motion.matches ? 1 : 0;
  let targetP = currentP;
  let inView = false;

  function scrollP() {
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable > 120) {
      return clamp(-rect.top / scrollable);
    }
    const startY = window.innerHeight * 0.78;
    const endY = -rect.height * 0.35;
    return clamp((startY - rect.top) / (startY - endY));
  }

  function render(p) {
    // Ink finishes by p = 0.78; final 22% gives breathing leeway to read the verified answer
    const p1 = prog(p, 0.04, 0.32);
    const p2 = prog(p, 0.32, 0.62);
    const p3 = prog(p, 0.62, 0.74);
    s1.forEach((el) => (el.style.strokeDashoffset = (1200 * (1 - p1)).toFixed(1)));
    s2.forEach((el) => (el.style.strokeDashoffset = (1200 * (1 - p2)).toFixed(1)));
    s3.forEach((el) => (el.style.strokeDashoffset = (1200 * (1 - p3)).toFixed(1)));

    stage.dataset.step = p >= 0.74 ? "3" : p >= 0.32 ? "2" : p >= 0.06 ? "1" : "";
  }

  function loop() {
    if (!motion.matches) {
      targetP = scrollP();
      currentP += (targetP - currentP) * 0.14;
      if (Math.abs(targetP - currentP) < 0.0005) currentP = targetP;
    }
    if (inView) render(currentP);
    requestAnimationFrame(loop);
  }

  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView) render(currentP);
    },
    { threshold: [0, 0.05] },
  ).observe(track);

  render(currentP);
  requestAnimationFrame(loop);
}
ipadLiveSync();

// Scroll-triggered animations for Moodle Inbox and interactive Python Coding Workbench.
function observeStepper(selector, steps, loopMs) {
  const el = document.querySelector(selector);
  if (!el) return null;
  let visible = false;
  let timers = [];
  const clear = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  function run() {
    clear();
    if (motion.matches) {
      el.dataset.step = String(steps[steps.length - 1][1]);
      return;
    }
    delete el.dataset.step;
    steps.forEach(([ms, val]) => {
      timers.push(setTimeout(() => (el.dataset.step = String(val)), ms));
    });
    timers.push(setTimeout(() => visible && run(), loopMs));
  }
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.3;
      if (visible) run();
      else clear();
    },
    { threshold: [0, 0.3] },
  ).observe(el);
  return run;
}
observeStepper(
  "#moodle-demo",
  [
    [500, 1],
    [1600, 2],
    [2800, 3],
  ],
  6200,
);
const rerunCode = observeStepper(
  "#code-demo",
  [
    [600, 1],
    [1250, 2],
    [1900, 3],
  ],
  5600,
);
const codeRunBtn = document.querySelector("#code-run-btn");
if (codeRunBtn && rerunCode) codeRunBtn.onclick = rerunCode;

// Pure Scroll-Driven 60fps Void -> Dock -> Cmd+Tab Wave -> BOOM -> Constellation (with end-dwell leeway)
function dunkMergeDemo() {
  const track = document.querySelector("#dunk-track");
  const root = document.querySelector("#dunk-demo");
  if (!track || !root) return;

  const title = document.querySelector("#dunk-title");
  const sub = document.querySelector("#dunk-sub");
  const cmd = document.querySelector("#dunk-cmd");
  const cmdText = document.querySelector("#dunk-cmd-text");
  const shelf = document.querySelector("#dunk-shelf");
  const dunkGlow = document.querySelector("#dunk-glow");
  const dunkGloss = document.querySelector("#dunk-gloss");
  const constellation = document.querySelector("#dunk-constellation");
  const sv = document.querySelector("#dunk-sv");
  const svDot = sv.querySelector(".sv-dot");

  const apps = [...root.querySelectorAll(".dunk-app")];
  const faults = apps.map((a) => a.querySelector(".dunk-fault"));
  const dots = apps.map((a) => a.querySelector(".dunk-dot"));

  const spec = [
    { name: "Goodnotes", vx: -38, vy: -14, vr: -9, dx: -33.25 },
    { name: "Obsidian", vx: -19, vy: -18, vr: 6, dx: -23.75 },
    { name: "ChatGPT", vx: 0, vy: -15, vr: -5, dx: -14.25 },
    { name: "Claude", vx: 20, vy: -18, vr: 8, dx: -4.75 },
    { name: "Gemini", vx: 38, vy: -12, vr: -7, dx: 4.75 },
    { name: "Anki", vx: -27, vy: 2, vr: 7, dx: 14.25 },
    { name: "Google Drive", vx: 2, vy: 4, vr: -6, dx: 23.75 },
    { name: "Moodle", vx: 29, vy: 2, vr: 9, dx: 33.25 },
  ];

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const prog = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (x) => x * x * (3 - 2 * x);
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeBack = (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const lerp = (a, b, t) => a + (b - a) * t;

  let currentP = motion.matches ? 1 : 0;
  let targetP = currentP;
  let lastStage = -1;
  let inView = false;

  function scrollProgress() {
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    return clamp(-rect.top / scrollable);
  }

  function renderDunk(rawP, now) {
    // Main merge completes by rawP = 0.84; final 16% is dwell time on the Constellation finale
    const p = clamp(rawP / 0.84);

    const stage = p < 0.28 ? 0 : p < 0.72 ? 1 : 2;
    if (stage !== lastStage) {
      lastStage = stage;
      if (stage === 0) {
        title.textContent = "Eight apps just to study one lecture.";
        sub.textContent =
          "Slides, notes, iPad ink, AI chats, and flashcards, all trapped in eight separate windows.";
      } else if (stage === 1) {
        title.textContent = "Stop ⌘Tab-ing through your degree.";
        sub.textContent =
          "Every lecture shouldn’t feel like a full-time file-management job.";
      } else {
        title.textContent = "Everything. One app.";
        sub.textContent =
          "Your slides, notes, Apple Pencil, flashcards, Moodle, and AI, finally talking to each other.";
      }
    }

    const dockIn = easeOut(prog(p, 0.14, 0.3));
    const dockCollapse = ease(prog(p, 0.66, 0.78));
    const impactBounce =
      p >= 0.76 && p <= 0.88
        ? 1 + Math.sin(prog(p, 0.76, 0.88) * Math.PI) * 0.06
        : 1;
    const shelfW = lerp(81, 14.5, dockCollapse);
    const shelfH = lerp(11.8, 13.8, dockCollapse);
    const shelfY = lerp(24, 0, dockIn);
    shelf.style.opacity = dockIn.toFixed(3);
    shelf.style.width = `${shelfW.toFixed(2)}cqw`;
    shelf.style.height = `${shelfH.toFixed(2)}cqw`;
    shelf.style.transform = `translate(-50%, calc(-50% + ${shelfY.toFixed(1)}px)) scale(${(lerp(0.94, 1, dockIn) * impactBounce).toFixed(3)})`;

    const hudIn = ease(prog(p, 0.36, 0.42));
    const hudOut = 1 - ease(prog(p, 0.61, 0.66));
    cmd.style.opacity = (hudIn * hudOut).toFixed(3);
    cmd.style.transform = `translate(-50%, ${lerp(-8, 0, hudIn).toFixed(1)}px) scale(${lerp(0.95, 1, hudIn).toFixed(3)})`;

    const waveT = prog(p, 0.38, 0.64);
    const waveActive = prog(p, 0.36, 0.41) * (1 - prog(p, 0.62, 0.66));
    const wavePos =
      waveT < 0.65
        ? lerp(0, 7, waveT / 0.65)
        : lerp(7, 1.5, (waveT - 0.65) / 0.35);
    if (waveActive > 0.05) {
      const nearest = Math.round(clamp(wavePos / 7) * 7);
      cmdText.textContent = spec[nearest].name;
    }

    const faultFade = 1 - ease(prog(p, 0.12, 0.22));
    const collapse = ease(prog(p, 0.66, 0.77));

    apps.forEach((el, i) => {
      const s = spec[i];
      const dStart = 0.16 + i * 0.015;
      const drop = ease(prog(p, dStart, dStart + 0.17));
      const driftY = Math.sin(now / 1150 + i * 0.95) * 0.85 * (1 - drop);
      const driftR = Math.cos(now / 1400 + i * 0.7) * 1.6 * (1 - drop);
      const arc = Math.sin(drop * Math.PI) * -2.2;

      let x = lerp(s.vx, s.dx, drop);
      let y = lerp(s.vy + driftY, -0.3, drop) + arc;
      let rot = lerp(s.vr + driftR, 0, drop);
      let scale = 1;

      if (waveActive > 0.001) {
        const dist = i - wavePos;
        const bell = Math.exp(-(dist * dist) * 1.15) * waveActive;
        scale += 0.3 * bell;
        y -= 2.6 * bell;
        el.style.zIndex = bell > 0.5 ? "5" : bell > 0.15 ? "4" : "3";
      } else {
        el.style.zIndex = "3";
      }

      if (collapse > 0) {
        x = lerp(x, 0, collapse);
        y = lerp(y, 0, collapse);
        scale = lerp(scale, 0.14, collapse);
      }

      const opacity = 1 - prog(p, 0.72, 0.78);
      el.style.transform = `translate(${x.toFixed(2)}cqw, ${y.toFixed(2)}cqw) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      faults[i].style.opacity = faultFade.toFixed(3);
      dots[i].style.opacity = (
        prog(drop, 0.75, 1) *
        (1 - prog(p, 0.65, 0.72))
      ).toFixed(3);
    });

    const glowIn = easeOut(prog(p, 0.74, 0.94));
    const dwellP = prog(rawP, 0.84, 1.0);
    const glowOp = glowIn * (0.72 + Math.sin(dwellP * Math.PI) * 0.28 + dwellP * 0.14);
    const glowScale = lerp(0.75, 1.15, glowIn) + dwellP * 0.18;
    if (dunkGlow) {
      dunkGlow.style.opacity = Math.min(1, glowOp).toFixed(3);
      dunkGlow.style.transform = `scale(${glowScale.toFixed(3)})`;
    }

    const glossT = prog(rawP, 0.78, 0.96);
    if (dunkGloss) {
      const glossOp = glossT > 0 && glossT < 1 ? Math.sin(glossT * Math.PI) * 0.9 : 0;
      dunkGloss.style.opacity = glossOp.toFixed(3);
      dunkGloss.style.transform = `rotate(22deg) translateX(${lerp(-20, 290, glossT).toFixed(1)}%)`;
    }

    const svP = prog(p, 0.75, 0.85);
    sv.style.opacity = clamp(svP * 2.4).toFixed(3);
    sv.style.transform = `scale(${(svP > 0 ? lerp(0.35, 1, easeBack(svP)) : 0.35).toFixed(3)})`;
    svDot.style.opacity = prog(p, 0.81, 0.88).toFixed(3);

    const constP = easeOut(prog(p, 0.83, 0.96));
    constellation.style.opacity = constP.toFixed(3);
    constellation.style.transform = `translateY(${lerp(-10, 0, constP).toFixed(1)}px)`;
    root.dataset.flow = constP > 0.5 ? "on" : "";
  }

  function loop(now) {
    if (!motion.matches) {
      targetP = scrollProgress();
      currentP += (targetP - currentP) * 0.14;
      if (Math.abs(targetP - currentP) < 0.0004) currentP = targetP;
    }
    if (inView) renderDunk(currentP, now);
    requestAnimationFrame(loop);
  }

  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView) renderDunk(currentP, performance.now());
    },
    { threshold: [0, 0.05] },
  ).observe(track);

  renderDunk(currentP, performance.now());
  requestAnimationFrame(loop);
}
dunkMergeDemo();

// Pure Scroll-Driven 60fps 100-Feature 3D Drum -> Explosion -> Implosion -> Studyversal Logo + Download
function finaleWheelDemo() {
  const track = document.querySelector("#finale-track");
  const root = document.querySelector("#finale-demo");
  if (!track || !root) return;

  const head = document.querySelector("#fin-head");
  const counter = document.querySelector("#fin-counter");
  const wheel = document.querySelector("#fin-wheel");
  const glow = document.querySelector("#fin-glow");
  const gloss = document.querySelector("#fin-gloss");
  const cta = document.querySelector("#fin-cta");
  const mobile = matchMedia("(max-width: 760px)");

  // 100 peak Studyversal features (first 20 = flagship bangers, 21..100 = deep real capabilities)
  const features = [
    "Box any diagram, ask AI",
    "Apple Pencil live ink sync",
    "Past-exam twin generator",
    "Moodle daily auto-filing",
    "FSRS spaced repetition",
    "Interactive knowledge map",
    "Local Python hidden tests",
    "One-click AI Undo",
    "Zero-server Drive sync",
    "Side chats without losing flow",
    "Printable refresher drills",
    "Editable About me.md memory",
    "100% local Markdown & PDFs",
    "Full Anki deck & history import",
    "Split any two files with ⌘D",
    "Instant ⌘K library search",
    "Bring Claude, Codex or Antigravity",
    "Three-step handwriting hints",
    "Auto-rescheduling exam plans",
    "Custom plain-text /skills",
    "Handwriting OCR verification",
    "Mistakes resurface before exams",
    "Card-to-slide deep links",
    "Flag cards for instant AI rewording",
    "LaTeX & KaTeX equation rendering",
    "Mermaid diagram blocks",
    "Callout & theorem boxes",
    "Wiki-links between notes",
    "Slide-to-note auto pairing",
    "PDF full-text search",
    "PDF region image snipping",
    "Select text to quote in chat",
    "@-mention notes, slides & chats",
    "Multi-question AI tick boxes",
    "Auto-naming chat threads",
    "Pin & organize chats in folders",
    "iPhone & iPad companion apps",
    "Remote Mac AI from your phone",
    "Offline-first studying",
    "Multiple course profiles",
    "Separate Google Drive per profile",
    "Separate Moodle per profile",
    "Moodle exam date detection",
    "Smart inbox file suggestions",
    "Drag-and-drop inbox sorting",
    "One-click Moodle filing undo",
    "Daily workload balancing",
    "Free-day smart suggestions",
    "Missed-day automatic catch-up",
    "Plain-text editable Plan.md",
    "Countdown to every exam",
    "Per-course readiness tracking",
    "Weak-topic drill insertion",
    "Worked solutions in separate notes",
    "Exercise sheet twin variations",
    "Mark-what-you-missed feedback",
    "Verified-only coding problems",
    "Stepped coding hints",
    "Local stdin/stdout test runner",
    "Zero cloud code execution",
    "Zero third-party servers",
    "Hidden app-only Drive folder",
    "Instant cross-Mac library sync",
    "No vendor lock-in ever",
    "Open notes in any editor",
    "Git-friendly plain folder layout",
    "Keyboard-first navigation",
    "⌘1–⌘5 instant view switching",
    "Mouse back/forward history",
    "Document outline edge rail",
    "Clean dark & light themes",
    "Warm sand paper color theme",
    "Distraction-free study mode",
    "Zero-bloat native Electron speed",
    "No extra AI subscription fee",
    "Your provider’s own rate limits",
    "Switch AI providers mid-semester",
    "Model & reasoning selector",
    "Context-aware split-pane chat",
    "Auto-linked lecture sources",
    "Card pause & resume controls",
    "Daily new-card pacing dial",
    "Retention rate analytics",
    "Upcoming review forecast bars",
    "Deck-scoped or global sessions",
    "iPad grid & ruled paper modes",
    "Night-mode ink inversion",
    "Per-problem iPad canvases",
    "Live Mac scroll-follow on iPad",
    "Instant iPad clip capture",
    "AI-discovered concept links",
    "Library insight highlights",
    "Interactive first-run tutorial",
    "Sample physics library built in",
    "Custom slash prompt templates",
    "Per-course exam property dates",
    "Zero ads, zero tracking",
    "Built for 2 a.m. exam prep",
    "Fast on Apple Silicon",
    "Every tool. One syllabus.",
  ];

  const count = features.length;
  const items = features.map((label, i) => {
    const el = document.createElement("div");
    el.className = "fin-item";
    el.innerHTML = `<b>${String(i + 1).padStart(3, "0")}</b>${label}`;
    el.style.opacity = "0";
    wheel.appendChild(el);
    return el;
  });

  // Pick 34 well-distributed items to form the high-impact 3D radial explosion cloud
  const burstIndices = new Set();
  for (let k = 0; k < 34; k++) burstIndices.add(Math.floor((k * count) / 34));
  burstIndices.add(count - 1);

  const burst = items.map((_, i) => {
    const angle = i * 2.39996 + 0.35;
    const ring = 0.45 + ((i * 37) % 100) / 135;
    return {
      inBurst: burstIndices.has(i),
      ex: Math.cos(angle) * 460 * ring,
      ey: Math.sin(angle) * 215 * ring,
      ez: ((i % 5) - 2) * 65,
      er: (i % 2 ? 1 : -1) * (6 + (i % 6) * 3.5),
    };
  });

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const prog = (p, a, b) => clamp((p - a) / (b - a));
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeIn = (x) => x * x * x;
  const easeBack = (x) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const lerp = (a, b, t) => a + (b - a) * t;

  let currentP = motion.matches ? 1 : 0;
  let targetP = currentP;
  let inView = false;

  function scrollP() {
    const rect = track.getBoundingClientRect();
    const scrollable = track.offsetHeight - window.innerHeight;
    if (scrollable > 120) {
      return clamp(-rect.top / scrollable);
    }
    const startY = window.innerHeight * 0.78;
    const endY = -rect.height * 0.35;
    return clamp((startY - rect.top) / (startY - endY));
  }

  function render(p) {
    // Phase 1 (0.00 -> 0.46): 100-feature 3D drum spin
    // First 20 features get generous readable travel (0.00 -> 0.22), then 21..100 rocket into hyper-speed (0.22 -> 0.46)!
    let spinIndex;
    if (p <= 0.22) {
      spinIndex = prog(p, 0, 0.22) * 19;
    } else {
      const fast = prog(p, 0.22, 0.46);
      spinIndex = 19 + Math.pow(fast, 1.45) * (count - 20);
    }
    const activeNum = Math.min(count, Math.floor(spinIndex) + 1);
    counter.textContent = `${String(activeNum).padStart(3, "0")} / ${count}`;

    // Phase 2: Radial 3D explosion (0.46 -> 0.59)
    const explode = easeOut(prog(p, 0.46, 0.59));
    // Phase 3: Violent implosion into center (0.60 -> 0.72)
    const implode = easeIn(prog(p, 0.6, 0.72));

    const headOp = 1 - prog(p, 0.44, 0.52);
    head.style.opacity = headOp.toFixed(3);
    head.style.transform = `translateY(${lerp(0, -14, 1 - headOp).toFixed(1)}px)`;

    const radius = mobile.matches ? 150 : 215;
    const spreadScale = mobile.matches ? 0.42 : 1;

    items.forEach((el, i) => {
      const delta = i - spinIndex;

      if (explode === 0) {
        const angleDeg = delta * 24;
        if (Math.abs(angleDeg) > 86) {
          if (el.style.opacity !== "0") el.style.opacity = "0";
          return;
        }
        const rad = (angleDeg * Math.PI) / 180;
        const y = Math.sin(rad) * radius;
        const z = (Math.cos(rad) - 1) * radius;
        const focus = Math.max(0, 1 - Math.abs(delta) * 0.68);
        const op = Math.pow(Math.cos(rad), 1.7);
        const sc = 0.82 + 0.24 * focus;
        el.style.opacity = op.toFixed(3);
        el.style.borderColor =
          focus > 0.72
            ? "rgba(255, 255, 255, 0.34)"
            : "rgba(255, 255, 255, 0.1)";
        el.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateX(${(-angleDeg * 0.72).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      } else {
        const b = burst[i];
        if (!b.inBurst) {
          if (el.style.opacity !== "0") el.style.opacity = "0";
          return;
        }
        const x = lerp(b.ex * spreadScale * explode, 0, implode);
        const y = lerp(b.ey * spreadScale * explode, 0, implode);
        const z = lerp(b.ez * explode, 0, implode);
        const rot = lerp(b.er * explode, 0, implode);
        const sc = lerp(0.72 + 0.14 * explode, 0.1, implode);
        const op = (1 - prog(p, 0.68, 0.73)) * clamp(explode * 2.5);
        el.style.opacity = op.toFixed(3);
        el.style.borderColor = "rgba(255, 255, 255, 0.22)";
        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      }
    });

    // Phase 4 (0.71 -> 0.80): Studyversal Apple-gloss Icon + Download CTA reveal
    // Phase 5 (0.80 -> 1.00): Dwell leeway — icon stays pinned while its white back-glow blooms & gloss sheen glides across!
    const ctaP = prog(p, 0.71, 0.81);
    const dwell = prog(p, 0.78, 1.0);

    cta.style.opacity = clamp(ctaP * 2.2).toFixed(3);
    cta.style.transform = `scale(${(ctaP > 0 ? lerp(0.72, 1, easeBack(ctaP)) : 0.72).toFixed(3)})`;
    cta.classList.toggle("ready", ctaP > 0.5);

    const glowIn = easeOut(prog(p, 0.7, 0.82));
    const glowBloom = Math.sin(dwell * Math.PI);
    glow.style.opacity = (glowIn * (0.68 + 0.32 * glowBloom)).toFixed(3);
    glow.style.transform = `scale(${(0.85 + 0.25 * glowIn + 0.22 * glowBloom).toFixed(3)})`;

    // Travelling Apple-style specular gloss sweep across the icon during the dwell scroll
    const sheen = prog(p, 0.8, 0.96);
    gloss.style.opacity = (Math.sin(sheen * Math.PI) * 0.9).toFixed(3);
    gloss.style.transform = `rotate(22deg) translateX(${lerp(-20, 320, sheen).toFixed(1)}%)`;
  }

  function loop() {
    if (!motion.matches) {
      targetP = scrollP();
      currentP += (targetP - currentP) * 0.14;
      if (Math.abs(targetP - currentP) < 0.0004) currentP = targetP;
    }
    if (inView) render(currentP);
    requestAnimationFrame(loop);
  }

  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      if (inView) render(currentP);
    },
    { threshold: [0, 0.05] },
  ).observe(track);

  render(currentP);
  requestAnimationFrame(loop);
}
finaleWheelDemo();
