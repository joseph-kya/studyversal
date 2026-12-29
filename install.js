(() => {
  const box = document.querySelector('dialog[aria-labelledby="install-title"]');
  const message = box.querySelector("#availability");
  const form = box.querySelector(".beta-request");
  const download = box.querySelector("#installer");
  const read = async path => {
    const response = await fetch(path, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw Error();
    return response.json();
  };
  let generation = 0;
  box.addEventListener("close", () => { if (!box.open) { generation++; form.reset(); } });
  box.onclick = event => {
    if (event.target !== box) return;
    const rect = box.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) box.close();
  };
  document.querySelectorAll("[data-install]").forEach(button => {
    button.onclick = async () => {
      const current = ++generation;
      const ios = button.dataset.install === "ios";
      form.hidden = download.hidden = true;
      box.querySelector("h3").textContent = ios ? "Studyversal for iOS" : "Studyversal for Mac";
      message.textContent = ios ? "The App Store download isn’t available yet." : "Checking beta availability…";
      box.showModal();
      if (ios) return;
      try {
        const { mode, origin } = await read("beta.json");
        if (current !== generation) return;
        if (mode === "public") {
          const r = await read("releases/beta/arm64.json");
          if (current !== generation) return;
          if (r.channel !== "beta" || r.arch !== "arm64" || !/^\d+\.\d+\.\d+$/.test(r.version) ||
              !Number.isSafeInteger(r.build) || r.dmg !==
              `https://github.com/joseph-kya/studyversal/releases/download/beta-${r.version}-${r.build}/Studyversal-arm64.dmg`) throw Error();
          message.textContent = `Beta ${r.version} for Apple silicon. Open the disk image, then drag Studyversal Beta into Applications.`;
          download.href = r.dmg;
          download.hidden = false;
        } else if (mode === "requests" && new URL(origin).origin === origin && origin.startsWith("https://")) {
          message.textContent = "Join the private beta for Apple silicon Macs. We’ll email you if your request is approved.";
          form.hidden = false;
          const submit = form.querySelector("button");
          const input = form.elements.email;
          submit.disabled = false;
          input.focus();
          form.onsubmit = async event => {
            event.preventDefault();
            submit.disabled = true;
            try {
              const result = await fetch(origin + "/requests", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: input.value.trim() }), credentials: "omit",
                redirect: "error", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(12000),
              });
              if (result.status !== 202) throw Error();
              if (current !== generation) return;
              form.reset();
              form.hidden = true;
              message.textContent = "Request received. We’ll email you if you’re approved.";
            } catch {
              if (current !== generation) return;
              submit.disabled = false;
              message.textContent = "We couldn’t confirm your request. Check your email address and try again.";
            }
          };
        } else message.textContent = "The Mac beta isn’t accepting requests yet.";
      } catch {
        if (current === generation) message.textContent = "We couldn’t check availability. Please try again.";
      }
    };
  });
})();
