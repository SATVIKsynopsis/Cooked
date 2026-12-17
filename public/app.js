(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tidy = (s) =>
    (s || "")
      .trim()
      .replace(/^(https?:\/\/)?(www\.)?(github\.com|codeforces\.com\/profile|leetcode\.com(\/u)?)\//i, "")
      .replace(/^@/, "")
      .replace(/\/$/, "");

  const loader = $("#loader");
  let timers = [];
  function startLoader(cf, lc) {
    const lines = [
      "reading your commits…",
      "counting your forks…",
      cf && "checking your Codeforces rating…",
      lc && "counting LeetCode hards…",
      "preheating the oven…",
      "plating your roast…",
    ].filter(Boolean);
    let i = 0;
    const line = $("#loader-line");
    line.textContent = lines[0];
    timers.push(setTimeout(() => (loader.hidden = false), 250));
    timers.push(setInterval(() => (line.textContent = lines[++i % lines.length]), 800));
  }
  function stopLoader() {
    timers.forEach((t) => (clearTimeout(t), clearInterval(t)));
    timers = [];
    loader.hidden = true;
  }
  addEventListener("pageshow", (e) => e.persisted && stopLoader());

  for (const form of document.querySelectorAll("[data-go]")) {
    const error = $(".field-error", form);
    form.noValidate = true;
    form.addEventListener("input", () => (error.hidden = true));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const value = (name) => tidy(form.elements[name]?.value);
      const gh = value("gh");
      const cf = value("cf");
      const lc = value("lc");
      const bad = (name, text) => {
        error.textContent = text;
        error.hidden = false;
        form.elements[name].focus();
      };
      if (!gh) return bad("gh", "Add your GitHub username first, that's where most of the score comes from.");
      if (!/^[a-z\d][a-z\d_-]{0,38}$/i.test(gh)) return bad("gh", "That doesn't look like a GitHub username.");
      if (cf && !/^[\w.-]{2,32}$/.test(cf)) return bad("cf", "That doesn't look like a Codeforces handle.");
      if (lc && !/^[\w.-]{1,40}$/.test(lc)) return bad("lc", "That doesn't look like a LeetCode username.");
      const p = new URLSearchParams();
      if (cf) p.set("cf", cf);
      if (lc) p.set("lc", lc);
      startLoader(cf, lc);
      location.href = `/u/${gh}${p.size ? `?${p}` : ""}`;
    });
  }

  const gh = $("#gh");
  if (gh) {
    const toggle = $(".toggle");
    toggle.addEventListener("click", () => {
      const open = $("#extra").classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      if (open) $("#cf").focus({ preventScroll: true });
    });
  }

  for (const btn of document.querySelectorAll("[data-copy]")) {
    const label = $("span", btn);
    const text = label.textContent;
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        label.textContent = "Copied ✓";
      } catch {
        prompt("Copy your link:", btn.dataset.copy);
        return;
      }
      setTimeout(() => (label.textContent = text), 1500);
    });
  }

  if (!("IntersectionObserver" in window)) return;

  if (!calm) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.remove("wait");
          io.unobserve(e.target);
        }
      },
      { threshold: 1 },
    );
    for (const t of document.querySelectorAll(".track")) {
      if (t.getBoundingClientRect().top < innerHeight) continue;
      t.classList.add("wait");
      io.observe(t);
    }
  }

  const dock = $("#dock");
  const score = $("#score .number");
  if (dock && score) {
    const onScreen = new Map();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) onScreen.set(e.target, e.isIntersecting || (e.target.id === "share" && e.boundingClientRect.top < 0));
      const up = !onScreen.get(score) && !onScreen.get($("#share"));
      dock.classList.toggle("up", up);
      dock.inert = !up;
    });
    io.observe(score);
    io.observe($("#share"));
  }
})();
