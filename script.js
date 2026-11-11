/* Vardakos Attorneys — interactions */
(() => {
  const body = document.body;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Preloader ---------- */
  const finishLoading = () => {
    if (body.classList.contains("is-loaded")) return;
    body.classList.add("is-loaded");
    body.classList.remove("is-loading");
    document.querySelectorAll(".hero .reveal").forEach((el) => el.classList.add("is-in"));
  };
  window.addEventListener("load", () => setTimeout(finishLoading, reduced ? 0 : 1700));
  setTimeout(finishLoading, 4000); // safety net if fonts are slow

  /* ---------- Year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Nav: scroll state, hide on scroll down, progress ---------- */
  const nav = document.querySelector(".nav");
  const progress = document.querySelector(".progress");
  let lastY = 0;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle("is-scrolled", y > 40);
    if (!body.classList.contains("menu-open")) {
      nav.classList.toggle("is-hidden", y > lastY && y > 400);
    }
    lastY = y;

    // gentle hero parallax
    if (!reduced) {
      const art = document.querySelector(".hero__art");
      const content = document.querySelector(".hero__content");
      if (y < window.innerHeight) {
        art.style.translate = `0 ${y * 0.18}px`;
        content.style.translate = `0 ${y * 0.08}px`;
        content.style.opacity = String(1 - y / (window.innerHeight * 0.9));
      }
    }
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Active link ---------- */
  const links = document.querySelectorAll(".nav__links a");
  const sections = [...links].map((a) => document.querySelector(a.getAttribute("href")));
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${e.target.id}`));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => s && sectionObserver.observe(s));

  /* ---------- Mobile menu ---------- */
  const burger = document.querySelector(".burger");
  const menu = document.querySelector(".menu");
  const toggleMenu = (open) => {
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => toggleMenu(!body.classList.contains("menu-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggleMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  document.querySelectorAll(".reveal").forEach((el) => {
    if (el.closest(".hero")) return;
    // stagger siblings in grids
    const parent = el.parentElement;
    if (parent && (parent.matches(".cards, .team, .stats, .steps"))) {
      const i = [...parent.children].indexOf(el);
      el.style.transitionDelay = `${(i % 4) * 0.1}s`;
    }
    revealObserver.observe(el);
  });

  /* ---------- Counters ---------- */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const duration = reduced ? 0 : 2200;
      const start = performance.now();
      const fmt = (n) => n.toLocaleString("en-US");
      const step = (now) => {
        const t = duration ? Math.min((now - start) / duration, 1) : 1;
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = fmt(Math.round(target * eased)) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach((el) => counterObserver.observe(el));

  /* ---------- Card spotlight origin ---------- */
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointerenter", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
    card.addEventListener("pointerleave", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Custom cursor + magnetic buttons ---------- */
  if (finePointer && !reduced) {
    const cursor = document.querySelector(".cursor");
    let cx = window.innerWidth / 2, cy = window.innerHeight / 2, tx = cx, ty = cy;
    window.addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; cursor.classList.add("is-active"); }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.querySelectorAll("a, button, .card, .member, input, select, textarea, label").forEach((el) => {
      el.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });

    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.3}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transition = "transform 0.6s cubic-bezier(0.16,1,0.3,1), color 0.5s, border-color 0.5s";
        btn.style.transform = "";
        setTimeout(() => (btn.style.transition = ""), 600);
      });
    });

    // hero art follows the pointer slightly
    const scales = document.querySelector(".scales");
    const hero = document.querySelector(".hero");
    hero.addEventListener("pointermove", (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = (e.clientY / window.innerHeight - 0.5) * 20;
      scales.style.transform = `translate(${x}px, ${y}px)`;
    });
  }

  /* ---------- Testimonials ---------- */
  const voices = [...document.querySelectorAll(".voice")];
  const count = document.querySelector(".voices__count b");
  let current = 0;
  let timer;
  const show = (i) => {
    current = (i + voices.length) % voices.length;
    voices.forEach((v, k) => v.classList.toggle("is-active", k === current));
    count.textContent = String(current + 1).padStart(2, "0");
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => show(current + 1), 7000); };
  document.querySelectorAll(".voices__btn").forEach((b) =>
    b.addEventListener("click", () => { show(current + Number(b.dataset.dir)); auto(); })
  );
  if (!reduced) auto();

  /* ---------- Contact form (front-end only) ---------- */
  const form = document.querySelector(".form");
  const status = form.querySelector(".form__status");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((input) => {
      const wrap = input.closest(".field") || input.closest(".check");
      const valid = input.type === "checkbox" ? input.checked : input.checkValidity() && input.value.trim() !== "";
      wrap.classList.toggle("is-invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      status.textContent = "Please complete the highlighted fields.";
      return;
    }
    const btn = form.querySelector("button[type=submit] span");
    btn.textContent = "Sending…";
    setTimeout(() => {
      form.reset();
      btn.textContent = "Send in Confidence";
      status.textContent = "Thank you. A partner will be in touch within one business day.";
    }, 1100);
  });
  form.addEventListener("input", (e) => {
    const wrap = e.target.closest(".field, .check");
    if (wrap) wrap.classList.remove("is-invalid");
  });
})();
