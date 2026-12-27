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
// Subtle 3D parallax in Hero Scene (desktop hover only)
const scene = document.querySelector("#hero-scene");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const hoverCapable = matchMedia("(hover: hover)");
if (scene && hoverCapable.matches) {
  document.querySelector(".hero").addEventListener("pointermove", (e) => {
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
  document.querySelector(".hero").addEventListener("pointerleave", () => {
    scene.style.setProperty("--px", "0");
    scene.style.setProperty("--py", "0");
  });
}

// "What happens after class?" tabs + zoom lightbox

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

// Interactive hero iPhone card review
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

// Past exam practice question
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
const tiles = [...document.querySelectorAll(".tile")];
const poses = [
  [0.19, 0.11, -16, 0.168],
  [0.52, 0.081, 12, 0.116],
  [1.015, 0.795, -12, 0.112],
];
let paths, travel, start, frame, departure;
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
  travel = Math.max(180, destination - innerHeight * 0.63 - departure);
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
  render(performance.now());
}
function render(time = 0) {
  frame = 0;
  const progress = motion.matches
    ? 1
    : Math.min(1, Math.max(0, (scrollY - departure) / travel));
  const remaining = 1 - progress * progress * (3 - 2 * progress);
  tiles.forEach((tile, i) => {
    const { x, y, scale, angle } = paths[i];
    const drift = Math.sin(time / 1300 + i * 2);
    tile.style.transform = remaining
      ? `translate(${x * remaining}px, ${(y + drift * 6) * remaining}px)
         rotate(${(angle + drift * 3) * remaining}deg)
         scale(${1 + (scale - 1) * remaining})`
      : "";
  });
  if (remaining && scrollY + innerHeight > start)
    frame = requestAnimationFrame(render);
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
