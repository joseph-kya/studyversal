(() => {
  const box = document.querySelector('dialog[aria-labelledby="install-title"]');
  const message = box.querySelector("#availability");
  const form = box.querySelector(".beta-request");
  const download = box.querySelector("#installer");
  const uniInput = form.elements.university;
  const uniList = form.querySelector("#uni-results");

  const read = async path => {
    const response = await fetch(path, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw Error();
    return response.json();
  };

  // Exact same university smart-search algorithm as onboarding (src/core/universities.ts).
  const flat = text => text.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/\p{M}/gu, "").replace(/ø/g, "o").replace(/ł/g, "l").replace(/æ/g, "a").replace(/([aou])e/g, "$1");
  const wordsIn = text => flat(text).split(/[^a-z0-9]+/).filter(Boolean);
  const EMPTY = new Set(["of", "the", "for", "and", "in", "at", "der", "die", "das", "fur", "und", "an", "am", "zu", "de", "la", "di", "du", "et", "y", "e"]);
  const SAID = {
    uni: ["uni"], university: ["universit"], universitat: ["universit"],
    tu: ["tu", "technische universit", "technical universit", "universit of technology"],
    fh: ["fh", "fachhochschule", "applied sciences", "hochschule"],
    hs: ["hs", "hochschule"], ph: ["ph", "padagogische hochschule"],
  };
  const nearly = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false;
    let at = 0;
    while (at < a.length && a[at] === b[at]) at++;
    const [x, y] = [a.slice(at), b.slice(at)];
    return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  };

  let indexed = null;
  let loadingUnis = null;
  const loadUnis = () => {
    if (indexed) return Promise.resolve(indexed);
    if (loadingUnis) return loadingUnis;
    loadingUnis = fetch("universities.json", { signal: AbortSignal.timeout(12000) })
      .then(r => (r.ok ? r.json() : []))
      .then(rows => {
        indexed = rows.map(([name, english, shortStr, city, country, moodle, size, instead = ""]) => {
          const of = { name, english: english || name, short: shortStr ? shortStr.split("|") : [], city, country, moodle, size, instead };
          const names = [of.name, of.english];
          const initials = names.map(n => wordsIn(n).filter(w => !EMPTY.has(w)).map(w => w[0]).join(""));
          const short = new Set([...of.short.map(s => wordsIn(s).join("")), ...initials.filter(i => i.length > 1)]);
          const words = new Set([...names, ...of.short, of.city, of.moodle.replace(/^(moodle\d*|elearning|lms|learn|www)\.|\.[a-z]+$/g, "")].flatMap(wordsIn));
          return { of, text: " " + names.map(n => wordsIn(n).join(" ")).join(" "), words, short, first: new Set(wordsIn(of.city)) };
        });
        return indexed;
      })
      .catch(() => []);
    return loadingUnis;
  };

  const score = (wanted, { of, text, words, short, first }, loose) => {
    let sum = 0;
    for (const word of wanted) {
      const meant = Object.hasOwn(SAID, word) ? SAID[word] : undefined;
      if (short.has(word)) sum += 12;
      else if (first.has(word)) sum += 10;
      else if (words.has(word)) sum += 8;
      else if (meant?.some(m => text.includes(" " + m))) sum += 4;
      else if ([...words].some(w => w.startsWith(word))) sum += 5;
      else if (loose && word.length > 3 && [...words].some(w => w.length > 3 && nearly(word, w.slice(0, Math.max(word.length, Math.min(w.length, word.length + 1)))))) sum += 2;
      else return 0;
    }
    const whole = short.has(wanted.join("")) ? 6 : 0;
    return sum + whole + 4 / Math.max(2, wordsIn(of.name).length) + of.size / 3 + (of.moodle ? 1 : 0);
  };

  const nearCountry = (() => {
    const loc = (navigator.language || "de-AT").split("-")[1];
    return loc && loc.length === 2 ? loc.toUpperCase() : "AT";
  })();

  const findUniversities = (typed, most = 6) => {
    if (!indexed) return [];
    const wanted = wordsIn(typed).filter((w, _, them) => !EMPTY.has(w) || them.length === 1);
    if (!wanted.length || typed.trim().length < 2) return [];
    const search = loose => indexed
      .map(k => ({ of: k.of, is: score(wanted, k, loose) }))
      .filter(k => k.is > 0)
      .map(k => ({ ...k, is: k.is + (k.of.country === nearCountry ? 1.5 : 0) }));
    let found = search(false);
    if (!found.length) found = search(true);
    return found.sort((a, b) => b.is - a.is || a.of.name.length - b.of.name.length).slice(0, most).map(f => f.of);
  };

  let matches = [];
  let activeIdx = -1;
  const hideUnis = () => {
    matches = [];
    activeIdx = -1;
    uniList.hidden = true;
    uniList.replaceChildren();
    uniInput.setAttribute("aria-expanded", "false");
  };
  const pickUni = u => {
    uniInput.value = u.name;
    hideUnis();
    form.elements.email.focus();
  };
  const renderUnis = () => {
    if (!matches.length) return hideUnis();
    uniList.replaceChildren(...matches.map((u, idx) => {
      const li = document.createElement("li");
      li.role = "option";
      li.setAttribute("aria-selected", idx === activeIdx ? "true" : "false");
      const b = document.createElement("b");
      b.textContent = u.name;
      const sm = document.createElement("small");
      sm.textContent = [u.city, u.country].filter(Boolean).join(", ");
      li.append(b, sm);
      li.onpointerdown = e => { e.preventDefault(); pickUni(u); };
      return li;
    }));
    uniList.hidden = false;
    uniInput.setAttribute("aria-expanded", "true");
  };

  uniInput.addEventListener("input", () => {
    matches = findUniversities(uniInput.value);
    activeIdx = matches.length ? 0 : -1;
    renderUnis();
  });
  uniInput.addEventListener("keydown", e => {
    if (uniList.hidden || !matches.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % matches.length;
      renderUnis();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + matches.length) % matches.length;
      renderUnis();
    } else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      pickUni(matches[activeIdx]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      hideUnis();
    }
  });
  uniInput.addEventListener("blur", () => setTimeout(hideUnis, 120));

  const TITLES = {
    mac: "Studyversal for Mac",
    windows: "Studyversal for Windows",
    ios: "Studyversal for iOS",
  };
  const COPY = {
    mac: "Join the private beta for Apple silicon Macs. We’ll email you if your request is approved.",
    windows: "Join the private beta for Windows 10 & 11. We’ll email you if your request is approved.",
    ios: "Join the private beta for iPhone and iPad (TestFlight). We’ll email you if your request is approved.",
  };

  let generation = 0;
  box.addEventListener("close", () => { if (!box.open) { generation++; form.reset(); hideUnis(); } });
  box.onclick = event => {
    if (event.target !== box) return;
    const rect = box.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) box.close();
  };

  document.querySelectorAll("[data-install]").forEach(button => {
    button.onclick = async () => {
      const current = ++generation;
      const platform = button.dataset.install === "windows" ? "windows" : button.dataset.install === "ios" ? "ios" : "mac";
      form.hidden = download.hidden = true;
      hideUnis();
      box.querySelector("h3").textContent = TITLES[platform];
      message.textContent = "Checking beta availability…";
      box.showModal();
      void loadUnis();
      try {
        const { mode, origin } = await read("beta.json");
        if (current !== generation) return;
        if (mode === "public" && platform === "mac") {
          const r = await read("releases/beta/arm64.json");
          if (current !== generation) return;
          if (r.channel !== "beta" || r.arch !== "arm64" || !/^\d+\.\d+\.\d+$/.test(r.version) ||
              !Number.isSafeInteger(r.build) || r.dmg !==
              `https://github.com/joseph-kya/studyversal/releases/download/beta-${r.version}-${r.build}/Studyversal-arm64.dmg`) throw Error();
          message.textContent = `Beta ${r.version} for Apple silicon. Open the disk image, then drag Studyversal Beta into Applications.`;
          download.href = r.dmg;
          download.hidden = false;
        } else if (mode === "requests" && new URL(origin).origin === origin && origin.startsWith("https://")) {
          message.textContent = COPY[platform];
          form.hidden = false;
          const submit = form.querySelector("button");
          submit.disabled = false;
          form.elements.name.focus();
          form.onsubmit = async event => {
            event.preventDefault();
            const age = Number.parseInt(form.elements.age.value, 10);
            if (!Number.isSafeInteger(age) || age < 13 || age > 120) {
              message.textContent = "Please enter a valid age between 13 and 120.";
              return;
            }
            submit.disabled = true;
            try {
              const payload = {
                name: form.elements.name.value.trim(),
                age,
                university: uniInput.value.trim(),
                email: form.elements.email.value.trim(),
                platform,
              };
              const result = await fetch(origin + "/requests", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload), credentials: "omit",
                redirect: "error", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(12000),
              });
              if (result.status !== 202) throw Error();
              if (current !== generation) return;
              form.reset();
              hideUnis();
              form.hidden = true;
              message.textContent = "Request received. We’ll email you if you’re approved.";
            } catch {
              if (current !== generation) return;
              submit.disabled = false;
              message.textContent = "We couldn’t confirm your request. Please check your details and try again.";
            }
          };
        } else message.textContent = "The beta isn’t accepting requests yet.";
      } catch {
        if (current === generation) message.textContent = "We couldn’t check availability. Please try again.";
      }
    };
  });
})();
