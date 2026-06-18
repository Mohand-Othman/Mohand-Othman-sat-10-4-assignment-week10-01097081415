
document.addEventListener("DOMContentLoaded", () => {
  initActiveNavOnScroll();
  initDarkModeToggle();
  initPortfolioFilter();
  initTestimonialsCarousel();
  initSettingsSidebar();
  initScrollToTop();
});


/* ══════════════════════════════════════════════════════════
   ACTIVE NAV LINK ON SCROLL
   ══════════════════════════════════════════════════════════ */
function initActiveNavOnScroll() {
  const navLinks = document.querySelectorAll(".nav-links a[href^='#']");

  const sectionIds = [
    "hero-section","about","skills-section","portfolio",
    "experience","testimonials","statistics-section","contact",
  ];

  const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);

  function setActiveLink(activeId) {
    navLinks.forEach(link => {
      const href = link.getAttribute("href").replace("#", "");
      if (href === activeId) {
        link.style.color      = "var(--color-primary, #6366f1)";
        link.style.fontWeight = "700";
      } else {
        link.style.color      = "";
        link.style.fontWeight = "";
      }
    });
  }

  function onScroll() {
    const scrollY = window.scrollY + window.innerHeight * 0.4;
    let current   = sections[0]?.id ?? "hero-section";
    sections.forEach(section => { if (section.offsetTop <= scrollY) current = section.id; });
    setActiveLink(current);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}


/* ══════════════════════════════════════════════════════════
    DARK / LIGHT MODE TOGGLE
   ══════════════════════════════════════════════════════════ */
function initDarkModeToggle() {
  const toggleBtn = document.getElementById("theme-toggle-button");
  if (!toggleBtn) return;

  const html = document.documentElement;

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    html.classList.remove("dark");
    toggleBtn.setAttribute("aria-pressed", "false");
  } else {
    html.classList.add("dark");
    toggleBtn.setAttribute("aria-pressed", "true");
  }

  toggleBtn.addEventListener("click", () => {
    const isDark = html.classList.toggle("dark");
    toggleBtn.setAttribute("aria-pressed", isDark.toString());
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}


/* ══════════════════════════════════════════════════════════
   PORTFOLIO FILTER
   ══════════════════════════════════════════════════════════ */
function initPortfolioFilter() {
  const filterBtns     = document.querySelectorAll(".portfolio-filter");
  const portfolioItems = document.querySelectorAll(".portfolio-item");
  const grid           = document.getElementById("portfolio-grid");

  if (!filterBtns.length) return;


  if (grid) {
    grid.style.display             = "grid";
    grid.style.gridTemplateColumns = "repeat(auto-fill, minmax(300px, 1fr))";
    grid.style.gap                 = "2rem";
  }

  /* --- Active / Inactive button styles  --- */
  function setActiveBtn(activeBtn) {
    filterBtns.forEach(b => {
      b.style.background = "";
      b.style.color      = "";
      b.style.boxShadow  = "";
      b.style.border     = "";
      b.setAttribute("aria-pressed", "false");
    });
    activeBtn.style.background = "linear-gradient(to left, var(--color-primary,#6366f1), var(--color-secondary,#8b5cf6))";
    activeBtn.style.color      = "#fff";
    activeBtn.style.boxShadow  = "0 4px 15px rgba(99,102,241,.4)";
    activeBtn.style.border     = "none";
    activeBtn.setAttribute("aria-pressed", "true");
  }

  /* --- Filter logic --- */
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      setActiveBtn(btn);

      portfolioItems.forEach(item => {
        const match = filter === "all" || item.dataset.category === filter;

        if (match) {
          /* show → fade-in */
          item.style.display   = "";         // restore grid item
          item.style.opacity   = "0";
          item.style.transform = "scale(0.95)";
          item.style.transition = "";

          requestAnimationFrame(() => {
            item.style.transition = "opacity .35s ease, transform .35s ease";
            item.style.opacity    = "1";
            item.style.transform  = "scale(1)";
          });
        } else {
          /* hide → fade-out then display:none */
          item.style.transition = "opacity .35s ease, transform .35s ease";
          item.style.opacity    = "0";
          item.style.transform  = "scale(0.95)";
          setTimeout(() => { item.style.display = "none"; }, 350);
        }
      });
    });
  });

  /* Activate "الكل" on load */
  const defaultBtn = document.querySelector('.portfolio-filter[data-filter="all"]');
  if (defaultBtn) {
    setActiveBtn(defaultBtn);
    portfolioItems.forEach(item => {
      item.style.display  = "";
      item.style.opacity  = "1";
      item.style.transform = "scale(1)";
    });
  }
}


/* ══════════════════════════════════════════════════════════
    TESTIMONIALS CAROUSEL
   ══════════════════════════════════════════════════════════ */
function initTestimonialsCarousel() {
  const carousel   = document.getElementById("testimonials-carousel");
  const prevBtn    = document.getElementById("prev-testimonial");
  const nextBtn    = document.getElementById("next-testimonial");
  const indicators = document.querySelectorAll(".carousel-indicator");

  if (!carousel) return;

  const cards      = carousel.querySelectorAll(".testimonial-card");
  const totalCards = cards.length;
  let currentIndex = 0;
  let autoPlayTimer = null;

  function getVisible() {
    if (window.innerWidth >= 992) return 3;
    if (window.innerWidth >= 576) return 2;
    return 1;
  }

  function maxIndex() { return Math.max(0, totalCards - getVisible()); }

  function updateCarousel(animate = true) {
    const visible = getVisible();
    const pct     = (100 / visible) * currentIndex;

    carousel.style.transition = animate ? "transform .5s ease-in-out" : "none";
    carousel.style.transform  = `translateX(${pct}%)`;

    const groupIndex = Math.floor(currentIndex / visible);
    indicators.forEach((dot, i) => {
      const active = i === groupIndex;
      dot.style.backgroundColor = active ? "var(--color-accent,#ec4899)" : "";
      dot.style.transform       = active ? "scale(1.3)" : "scale(1)";
      dot.setAttribute("aria-selected", active.toString());
    });

    cards.forEach((card, i) => {
      card.setAttribute("aria-hidden",
        (i < currentIndex || i >= currentIndex + visible).toString());
    });
  }

  function goNext() { currentIndex = currentIndex >= maxIndex() ? 0 : currentIndex + 1; updateCarousel(); }
  function goPrev() { currentIndex = currentIndex <= 0 ? maxIndex() : currentIndex - 1; updateCarousel(); }
  function startAutoPlay() { stopAutoPlay(); autoPlayTimer = setInterval(goNext, 4000); }
  function stopAutoPlay()  { if (autoPlayTimer) clearInterval(autoPlayTimer); }

  function setCardWidths() {
    const visible = getVisible();
    cards.forEach(card => {
      card.style.width     = `${100 / visible}%`;
      card.style.flexShrink = "0";
    });
    if (currentIndex > maxIndex()) currentIndex = maxIndex();
    updateCarousel(false);
  }

  nextBtn?.addEventListener("click", () => { goNext(); startAutoPlay(); });
  prevBtn?.addEventListener("click", () => { goPrev(); startAutoPlay(); });

  indicators.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      currentIndex = Math.min(i * getVisible(), maxIndex());
      updateCarousel();
      startAutoPlay();
    });
  });

  let touchStartX = 0;
  carousel.addEventListener("touchstart", e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener("touchend", e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { diff > 0 ? goNext() : goPrev(); startAutoPlay(); }
  }, { passive: true });

  carousel.parentElement?.addEventListener("mouseenter", stopAutoPlay);
  carousel.parentElement?.addEventListener("mouseleave", startAutoPlay);
  window.addEventListener("resize", setCardWidths, { passive: true });

  setCardWidths();
  startAutoPlay();
}


/* ══════════════════════════════════════════════════════════
    SETTINGS SIDEBAR — Theme Colors + Fonts
   ══════════════════════════════════════════════════════════ */
function initSettingsSidebar() {
  const toggleBtn = document.getElementById("settings-toggle");
  const sidebar   = document.getElementById("settings-sidebar");
  const closeBtn  = document.getElementById("close-settings");
  const resetBtn  = document.getElementById("reset-settings");

  if (!sidebar) return;

  /* ── Open / Close ── */
  function openSidebar() {
    sidebar.classList.remove("translate-x-full");
    sidebar.setAttribute("aria-hidden", "false");
    toggleBtn?.setAttribute("aria-expanded", "true");
  }
  function closeSidebar() {
    sidebar.classList.add("translate-x-full");
    sidebar.setAttribute("aria-hidden", "true");
    toggleBtn?.setAttribute("aria-expanded", "false");
  }
  function isSidebarOpen() {
    return !sidebar.classList.contains("translate-x-full");
  }

  toggleBtn?.addEventListener("click", e => {
    e.stopPropagation();
    isSidebarOpen() ? closeSidebar() : openSidebar();
  });
  closeBtn?.addEventListener("click", closeSidebar);
  document.addEventListener("click", e => {
    if (isSidebarOpen() && !sidebar.contains(e.target) && !toggleBtn?.contains(e.target))
      closeSidebar();
  });

  /* ── Theme color definitions ── */
  const themes = [
    { name: "أزرق",              primary: "#3b82f6", secondary: "#06b6d4", accent: "#6366f1" },
    { name: "أخضر",              primary: "#10b981", secondary: "#059669", accent: "#34d399" },
    { name: "وردي",              primary: "#ec4899", secondary: "#f43f5e", accent: "#a855f7" },
    { name: "بنفسجي (افتراضي)", primary: "#6366f1", secondary: "#8b5cf6", accent: "#ec4899" },
    { name: "برتقالي",           primary: "#f97316", secondary: "#f59e0b", accent: "#ef4444" },
    { name: "أحمر",              primary: "#ef4444", secondary: "#dc2626", accent: "#f97316" },
  ];
  const DEFAULT_IDX = 3;

  /* ── color circles  ── */
  const colorsGrid = document.getElementById("theme-colors-grid");

  if (colorsGrid) {
    
    colorsGrid.innerHTML = "";
    colorsGrid.style.cssText = "display:flex; flex-wrap:wrap; gap:16px; justify-content:center; padding:4px 0;";

    themes.forEach((theme, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.title = theme.name;
      btn.setAttribute("aria-label", `تغيير اللون إلى ${theme.name}`);

      btn.style.cssText = `
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: 3px solid transparent;
        background: linear-gradient(135deg, ${theme.primary}, ${theme.secondary});
        cursor: pointer;
        transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease;
        position: relative;
        outline: none;
        flex-shrink: 0;
        padding: 0;
      `;

      btn.innerHTML = `
        <span class="check-icon" style="
          position:absolute; inset:0;
          display:flex; align-items:center; justify-content:center;
          opacity:0; transition:opacity .2s;
          color:#fff; font-size:18px;
        ">
          <i class="fa-solid fa-check" style="filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))"></i>
        </span>`;

      btn.addEventListener("mouseenter", () => {
        if (!btn.dataset.active) {
          btn.style.transform = "scale(1.12)";
          btn.style.boxShadow = `0 0 0 4px ${theme.primary}55`;
        }
      });
      btn.addEventListener("mouseleave", () => {
        if (!btn.dataset.active) {
          btn.style.transform = "scale(1)";
          btn.style.boxShadow = "none";
        }
      });
      btn.addEventListener("click", () => {
        applyThemeColors(theme);
        localStorage.setItem("themeIndex", idx);
        activateColorBtn(idx);
      });

      colorsGrid.appendChild(btn);
    });
  }

  /* ── Activate a circle button ── */
  function activateColorBtn(idx) {
    if (!colorsGrid) return;
    const btns = colorsGrid.querySelectorAll("button");

    btns.forEach(b => {
      b.style.borderColor = "transparent";
      b.style.transform   = "scale(1)";
      b.style.boxShadow   = "none";
      const chk = b.querySelector(".check-icon");
      if (chk) chk.style.opacity = "0";
      delete b.dataset.active;
    });

    const target = btns[idx];
    if (!target) return;
    target.style.borderColor = "#fff";
    target.style.transform   = "scale(1.12)";
    target.style.boxShadow   = `0 0 0 4px ${themes[idx].primary}55`;
    const chk = target.querySelector(".check-icon");
    if (chk) chk.style.opacity = "1";
    target.dataset.active = "true";
  }

  /* ── Apply theme colors via injected <style> ── */
  function applyThemeColors({ primary, secondary, accent }) {
    let tag = document.getElementById("dynamic-theme-style");
    if (!tag) {
      tag = document.createElement("style");
      tag.id = "dynamic-theme-style";
      document.head.appendChild(tag);
    }

    tag.textContent = `
      :root {
        --color-primary:   ${primary};
        --color-secondary: ${secondary};
        --color-accent:    ${accent};
      }

      /* text */
      .text-primary   { color: ${primary}   !important; }
      .text-secondary { color: ${secondary} !important; }
      .text-accent    { color: ${accent}    !important; }

      /* backgrounds */
      .bg-primary   { background-color: ${primary}   !important; }
      .bg-secondary { background-color: ${secondary} !important; }
      .bg-accent    { background-color: ${accent}    !important; }

      .hover\\:bg-primary:hover   { background-color: ${primary}   !important; }
      .hover\\:bg-secondary:hover { background-color: ${secondary} !important; }
      .hover\\:bg-accent:hover    { background-color: ${accent}    !important; }

      /* borders */
      .border-primary   { border-color: ${primary}   !important; }
      .border-secondary { border-color: ${secondary} !important; }
      .border-accent    { border-color: ${accent}    !important; }

      .hover\\:border-primary:hover   { border-color: ${primary}   !important; }
      .hover\\:border-secondary:hover { border-color: ${secondary} !important; }
      .hover\\:border-accent:hover    { border-color: ${accent}    !important; }

      /* Tailwind gradient stops (still in HTML) */
      .from-primary   { --tw-gradient-from: ${primary}   !important; }
      .from-secondary { --tw-gradient-from: ${secondary} !important; }
      .from-accent    { --tw-gradient-from: ${accent}    !important; }
      .via-primary    { --tw-gradient-via:  ${primary}   !important; }
      .via-secondary  { --tw-gradient-via:  ${secondary} !important; }
      .via-accent     { --tw-gradient-via:  ${accent}    !important; }
      .to-primary     { --tw-gradient-to:   ${primary}   !important; }
      .to-secondary   { --tw-gradient-to:   ${secondary} !important; }
      .to-accent      { --tw-gradient-to:   ${accent}    !important; }

      /* alpha variants */
      .bg-primary\\/10   { background-color: ${primary}1A   !important; }
      .bg-primary\\/20   { background-color: ${primary}33   !important; }
      .bg-secondary\\/20 { background-color: ${secondary}33 !important; }
      .bg-accent\\/20    { background-color: ${accent}33   !important; }

      /* shadows */
      .shadow-primary\\/30   { --tw-shadow-color: ${primary}4D   !important; }
      .shadow-primary\\/50   { --tw-shadow-color: ${primary}80   !important; }
      .shadow-secondary\\/30 { --tw-shadow-color: ${secondary}4D !important; }
      .shadow-accent\\/30    { --tw-shadow-color: ${accent}4D    !important; }

      /* focus/ring */
      .ring-primary                   { --tw-ring-color: ${primary} !important; }
      .focus\\:border-primary:focus    { border-color: ${primary}   !important; }
      .hover\\:ring-primary\\/50:hover { --tw-ring-color: ${primary}80 !important; }

      /* Bootstrap overrides */
      .btn-primary              { background-color: ${primary}   !important; border-color: ${primary}   !important; }
      .btn-primary:hover        { background-color: ${secondary} !important; border-color: ${secondary} !important; }
      .btn-outline-primary      { color: ${primary} !important; border-color: ${primary} !important; }
      .btn-outline-primary:hover{ background-color: ${primary} !important; color:#fff !important; }
    `;
  }

  /* ── Fonts ── */
  const fontMap = {
    tajawal:    "'Tajawal', sans-serif",
    cairo:      "'Cairo', sans-serif",
    alexandria: "'Alexandria', sans-serif",
  };
  const fontBtns = document.querySelectorAll(".font-option");

  function applyFont(fontKey) {
    document.body.style.fontFamily = fontMap[fontKey] ?? fontMap.tajawal;
    localStorage.setItem("selectedFont", fontKey);

    fontBtns.forEach(b => {
      const active = b.dataset.font === fontKey;
      b.style.borderColor     = active ? "var(--color-primary,#6366f1)" : "";
      b.style.backgroundColor = active ? "rgba(99,102,241,.08)"         : "";
      b.setAttribute("aria-checked", active.toString());
    });
  }

  fontBtns.forEach(btn => btn.addEventListener("click", () => applyFont(btn.dataset.font)));

  /* ── Reset ── */
  resetBtn?.addEventListener("click", () => {
    applyThemeColors(themes[DEFAULT_IDX]);
    applyFont("tajawal");
    localStorage.removeItem("themeIndex");
    localStorage.removeItem("selectedFont");
    activateColorBtn(DEFAULT_IDX);
  });

  /* ── Restore on load ── */
  const saved = localStorage.getItem("themeIndex");
  const initIdx = (saved !== null && themes[+saved]) ? +saved : DEFAULT_IDX;
  applyThemeColors(themes[initIdx]);
  activateColorBtn(initIdx);

  const savedFont = localStorage.getItem("selectedFont") ?? "tajawal";
  applyFont(savedFont);
}


/* ══════════════════════════════════════════════════════════
   SCROLL TO TOP
   ══════════════════════════════════════════════════════════ */
function initScrollToTop() {
  const btn = document.getElementById("scroll-to-top");
  if (!btn) return;

  btn.style.opacity    = "0";
  btn.style.visibility = "hidden";
  btn.style.transition = "opacity .3s ease, visibility .3s ease";

  window.addEventListener("scroll", () => {
    const show = window.scrollY > 400;
    btn.style.opacity    = show ? "1" : "0";
    btn.style.visibility = show ? "visible" : "hidden";
  }, { passive: true });

  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}