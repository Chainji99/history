/* ==========================================================================
   CHRONOS V2 — Bilingual Interactive Engine, Spotlight Aura & Animations
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.CHRONOS_DATA;
  if (!DATA) return;

  let currentLang = localStorage.getItem("chronos_lang") || "th";
  if (currentLang !== "th" && currentLang !== "en") currentLang = "th";

  function t(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[currentLang] || obj.th || obj.en || "";
  }

  function ui(key) {
    return (DATA.ui[currentLang] && DATA.ui[currentLang][key]) || DATA.ui.th[key] || key;
  }

  // ========================================================================
  // 1. CURSOR SPOTLIGHT AURA FOR GLASS CARDS
  // ========================================================================
  document.addEventListener(
    "mousemove",
    (e) => {
      const card = e.target.closest(".glass-spotlight");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    },
    { passive: true }
  );

  // ========================================================================
  // 2. LIVING CELESTIAL CONSTELLATION & SHOOTING-STAR CANVAS
  // ========================================================================
  const canvas = document.getElementById("starfield-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let burstParticles = [];
  let shootingStars = [];
  let pointerOffset = { x: 0, y: 0 };

  window.addEventListener(
    "mousemove",
    (e) => {
      pointerOffset.x = (e.clientX / window.innerWidth - 0.5) * 18;
      pointerOffset.y = (e.clientY / window.innerHeight - 0.5) * 18;
    },
    { passive: true }
  );

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function initParticles() {
    const count = Math.min(115, Math.floor((window.innerWidth * window.innerHeight) / 13500));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.4,
      vx: (Math.random() - 0.5) * 0.14,
      vy: (Math.random() - 0.5) * 0.14 - 0.04,
      alpha: Math.random() * 0.65 + 0.2,
      twinkleSpeed: Math.random() * 0.025 + 0.008,
      twinklePhase: Math.random() * Math.PI * 2,
      depth: Math.random() * 0.9 + 0.2,
      gold: Math.random() > 0.3
    }));
  }

  function maybeSpawnShootingStar() {
    if (shootingStars.length < 2 && Math.random() < 0.007) {
      shootingStars.push({
        x: Math.random() * canvas.width * 0.75,
        y: Math.random() * canvas.height * 0.35,
        vx: 7 + Math.random() * 4,
        vy: 3.2 + Math.random() * 2.2,
        len: 85 + Math.random() * 55,
        life: 1
      });
    }
  }

  function spawnCelebrationBurst() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    for (let i = 0; i < 75; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5.5 + 2;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        r: Math.random() * 3.5 + 1.5,
        life: 1,
        color: i % 2 === 0 ? "#FFFDF5" : "#D4AF37"
      });
    }
  }

  function animateCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw stars and faint constellation links
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.twinklePhase += p.twinkleSpeed;

      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      const drawX = p.x - pointerOffset.x * p.depth;
      const drawY = p.y - pointerOffset.y * p.depth;
      const pulseAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.twinklePhase));

      // Constellation lines between close bright gold stars
      if (p.gold && p.r > 1.2) {
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          if (!q.gold || q.r <= 1.1) continue;
          const qx = q.x - pointerOffset.x * q.depth;
          const qy = q.y - pointerOffset.y * q.depth;
          const dx = drawX - qx;
          const dy = drawY - qy;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15000) {
            const lineAlpha = (1 - distSq / 15000) * 0.14;
            ctx.beginPath();
            ctx.moveTo(drawX, drawY);
            ctx.lineTo(qx, qy);
            ctx.strokeStyle = `rgba(212, 175, 55, ${lineAlpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      ctx.beginPath();
      ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? `rgba(235, 208, 130, ${pulseAlpha})`
        : `rgba(195, 220, 255, ${pulseAlpha * 0.75})`;
      ctx.fill();
    }

    // Shooting stars
    maybeSpawnShootingStar();
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.life -= 0.018;
      if (s.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.len, s.y - s.len * 0.45);
      grad.addColorStop(0, `rgba(255, 253, 245, ${s.life * 0.85})`);
      grad.addColorStop(1, "rgba(212, 175, 55, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.len, s.y - s.len * 0.45);
      ctx.stroke();
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.08;
      b.life -= 0.015;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = b.life;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(animateCanvas);
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    initParticles();
  });
  resizeCanvas();
  initParticles();
  animateCanvas();

  // ========================================================================
  // 3. CINEMATIC ENTRANCE CURTAIN
  // ========================================================================
  const introCurtain = document.getElementById("intro-curtain");
  const introYearEl = document.getElementById("intro-year-counter");
  const introLabelEl = document.getElementById("intro-epoch-label");
  const skipIntroBtn = document.getElementById("skip-intro-btn");
  const replayIntroBtn = document.getElementById("replay-intro-btn");
  const footerReplayBtn = document.getElementById("footer-replay-btn");

  const introKeyframes = [
    { year: "300,000 BCE", label: { th: "จุดเริ่มต้นแห่งมวลมนุษยชาติ", en: "Dawn of Humanity" } },
    { year: "3,200 BCE", label: { th: "อักษรคูนิฟอร์ม & อารยธรรมลุ่มน้ำ", en: "Cuneiform & River Civilizations" } },
    { year: "500 BCE", label: { th: "กรีก โรมัน & เส้นทางสายไหม", en: "Classical Empires & The Silk Road" } },
    { year: "1283 CE", label: { th: "ยุคทองตะวันออก & ลายสือไทย", en: "Eastern Golden Ages & Sukhothai" } },
    { year: "1492 CE", label: { th: "เรอเนสซองส์ & การสำรวจโลก", en: "Renaissance & Age of Discovery" } },
    { year: "1969 CE", label: { th: "ปฏิวัติอุตสาหกรรม & ยุคอวกาศ", en: "Industrial Revolution & Moon Landing" } },
    { year: "2026 CE", label: { th: "CHRONOS • พร้อมเปิดประตูสู่อดีต", en: "CHRONOS • Archive Unlocked" } }
  ];

  let introTimers = [];
  function clearIntroTimers() {
    introTimers.forEach((tm) => clearTimeout(tm));
    introTimers = [];
  }

  function finishIntro() {
    clearIntroTimers();
    introCurtain.classList.add("beam-expand");
    introTimers.push(
      setTimeout(() => {
        introCurtain.classList.add("splitting");
        document.body.classList.remove("intro-active");
        document.body.classList.add("hero-revealed");
        animateHeroCounters();
      }, 220)
    );
    introTimers.push(
      setTimeout(() => {
        introCurtain.classList.add("hidden");
      }, 1250)
    );
  }

  function runIntroSequence() {
    clearIntroTimers();
    document.body.classList.add("intro-active");
    document.body.classList.remove("hero-revealed");
    introCurtain.classList.remove("hidden", "splitting", "beam-expand");

    const svg = introCurtain.querySelector(".astrolabe-svg");
    if (svg) {
      const clone = svg.cloneNode(true);
      svg.parentNode.replaceChild(clone, svg);
    }

    introKeyframes.forEach((kf, idx) => {
      const tm = setTimeout(() => {
        introYearEl.textContent = kf.year;
        introLabelEl.textContent = t(kf.label);
      }, idx * 290);
      introTimers.push(tm);
    });

    introTimers.push(setTimeout(finishIntro, introKeyframes.length * 290 + 260));
  }

  skipIntroBtn.addEventListener("click", finishIntro);
  replayIntroBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(runIntroSequence, 200);
  });
  footerReplayBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(runIntroSequence, 350);
  });

  // ========================================================================
  // 4. HERO COUNTERS & 3D TILT CARD
  // ========================================================================
  const statEventsEl = document.getElementById("stat-events-count");
  if (statEventsEl) statEventsEl.dataset.countTarget = String(DATA.events.length);

  let countersAnimated = false;
  function animateHeroCounters() {
    if (countersAnimated) return;
    countersAnimated = true;
    document.querySelectorAll("[data-count-target]").forEach((el) => {
      const target = Number(el.dataset.countTarget);
      const duration = 1100;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + (target >= 12 ? "+" : "");
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  const tiltCard = document.getElementById("hero-tilt-card");
  if (tiltCard) {
    tiltCard.addEventListener("mousemove", (e) => {
      const rect = tiltCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      tiltCard.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg) scale(1.015)`;
    });
    tiltCard.addEventListener("mouseleave", () => {
      tiltCard.style.transform = "rotateY(0deg) rotateX(0deg) scale(1)";
    });
  }

  // ========================================================================
  // 5. SCROLL PROGRESS, REVEAL & FLOATING SECTION PILL
  // ========================================================================
  const progressBar = document.getElementById("scroll-progress-bar");
  const floatingPill = document.getElementById("floating-era-pill");
  const floatingText = document.getElementById("floating-era-text");

  const sectionLabels = [
    { id: "hero", label: { th: "CHRONOS • บทนำแห่งกาลเวลา", en: "CHRONOS • Introduction" } },
    { id: "epochs", label: { th: "EPOCH I–VII • 7 มหายุคสมัย", en: "EPOCH I–VII • 7 Grand Epochs" } },
    { id: "timeline", label: { th: "TIMELINE • เส้นเวลาประวัติศาสตร์โลก", en: "TIMELINE • Master Chronology" } },
    { id: "atlas", label: { th: "ATLAS • แผนที่อารยธรรมโลก", en: "ATLAS • World Civilizations" } },
    { id: "figures", label: { th: "ICONS • ทำเนียบบุคคลสำคัญ", en: "ICONS • Hall of Thinkers" } },
    { id: "inventions", label: { th: "INNOVATION • นวัตกรรมพลิกโลก", en: "INNOVATION • Breakthroughs" } },
    { id: "quiz", label: { th: "QUIZ • ทดสอบความรู้ประวัติศาสตร์", en: "QUIZ • Mastery Challenge" } }
  ];

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${pct}%`;

    if (scrollTop > 320) floatingPill.classList.add("visible");
    else floatingPill.classList.remove("visible");

    let current = sectionLabels[0];
    for (const sec of sectionLabels) {
      const el = document.getElementById(sec.id);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) current = sec;
    }
    floatingText.textContent = t(current.label);
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const navLinks = document.getElementById("nav-links");
  mobileMenuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  // ========================================================================
  // 6. SECTION 1: RENDER 7 GRAND EPOCHS
  // ========================================================================
  const epochsGrid = document.getElementById("epochs-grid");

  function renderEpochs() {
    epochsGrid.innerHTML = DATA.epochs
      .map(
        (ep) => `
      <article class="epoch-card glass-spotlight" style="--epoch-color: ${ep.color}" data-era-jump="${ep.id}" tabindex="0">
        <div class="epoch-top-row">
          <span class="epoch-num">${ep.num}</span>
          <span class="epoch-icon-badge" aria-hidden="true">${ep.icon}</span>
        </div>
        <div class="epoch-span">${ep.span}</div>
        <h3 class="epoch-name">${t(ep.name)}</h3>
        <div class="epoch-sub">${t(ep.sub)}</div>
        <p class="epoch-summary">${t(ep.summary)}</p>
        <div class="epoch-tags">
          ${t(ep.tags).map((tag) => `<span class="mini-tag">${tag}</span>`).join("")}
        </div>
      </article>
    `
      )
      .join("");

    epochsGrid.querySelectorAll("[data-era-jump]").forEach((card) => {
      card.addEventListener("click", () => jumpToTimelineEra(card.dataset.eraJump));
    });
  }

  document.querySelectorAll("[data-jump-era]").forEach((banner) => {
    banner.addEventListener("click", () => jumpToTimelineEra(banner.dataset.jumpEra));
  });

  function jumpToTimelineEra(eraId) {
    tlState.era = eraId;
    renderEraPills();
    renderTimeline();
    document.getElementById("timeline").scrollIntoView({ behavior: "smooth" });
  }

  // ========================================================================
  // 7. SECTION 2: MASTER INTERACTIVE TIMELINE & DOSSIER MODAL
  // ========================================================================
  const tlWrapper = document.getElementById("timeline-wrapper");
  const tlSearchInput = document.getElementById("tl-search-input");
  const tlRegionSelect = document.getElementById("tl-region-filter");
  const tlCategorySelect = document.getElementById("tl-category-filter");
  const tlEraPills = document.getElementById("tl-era-pills");
  const tlResultCount = document.getElementById("tl-result-count");
  const tlResetBtn = document.getElementById("tl-reset-btn");

  const tlState = { era: "all", region: "all", category: "all", query: "" };
  let filteredEvents = [...DATA.events];
  let activeEventIndex = 0;

  function getEpochById(id) {
    return DATA.epochs.find((e) => e.id === id) || DATA.epochs[0];
  }

  function renderSelectOptions() {
    const prevReg = tlState.region;
    const prevCat = tlState.category;

    tlRegionSelect.innerHTML = Object.entries(DATA.regions)
      .map(([k, val]) => `<option value="${k}">${t(val)}</option>`)
      .join("");
    tlRegionSelect.value = prevReg;

    tlCategorySelect.innerHTML = Object.entries(DATA.categories)
      .map(([k, val]) => `<option value="${k}">${t(val)}</option>`)
      .join("");
    tlCategorySelect.value = prevCat;
  }

  function renderEraPills() {
    const allPill = `<button class="era-pill ${tlState.era === "all" ? "active" : ""}" data-era="all" type="button">${ui("allEras")}</button>`;
    const eraPills = DATA.epochs
      .map(
        (ep) =>
          `<button class="era-pill ${tlState.era === ep.id ? "active" : ""}" data-era="${ep.id}" type="button">${ep.icon} ${t(ep.name)}</button>`
      )
      .join("");
    tlEraPills.innerHTML = allPill + eraPills;

    tlEraPills.querySelectorAll("[data-era]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tlState.era = btn.dataset.era;
        renderEraPills();
        renderTimeline();
      });
    });
  }

  function renderTimeline() {
    const q = tlState.query.trim().toLowerCase();
    filteredEvents = DATA.events
      .filter((ev) => {
        if (tlState.era !== "all" && ev.era !== tlState.era) return false;
        if (tlState.region !== "all" && ev.regionKey !== tlState.region) return false;
        if (tlState.category !== "all" && ev.categoryKey !== tlState.category) return false;
        if (q) {
          const hay = `${ev.title.th} ${ev.title.en} ${ev.summary.th} ${ev.summary.en} ${ev.year} ${ev.figures.th.join(" ")} ${ev.figures.en.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.sortYear - b.sortYear);

    tlResultCount.textContent =
      currentLang === "th"
        ? `พบ ${filteredEvents.length} เหตุการณ์สำคัญ จากทั้งหมด ${DATA.events.length} จุดเปลี่ยนโลก`
        : `Showing ${filteredEvents.length} of ${DATA.events.length} historical turning points`;

    if (filteredEvents.length === 0) {
      tlWrapper.innerHTML = `
        <div class="empty-state">
          <p style="font-size: 1.05rem; color: var(--gold-100); margin-bottom: 0.4rem;">${ui("emptyTitle")}</p>
          <p style="font-size: 0.86rem;">${ui("emptyDesc")}</p>
        </div>
      `;
      return;
    }

    tlWrapper.innerHTML = filteredEvents
      .map((ev, idx) => {
        const ep = getEpochById(ev.era);
        const side = idx % 2 === 0 ? "left" : "right";
        const regLabel = t(DATA.regions[ev.regionKey]).replace(/^[^\s]+\s/, "");
        const catLabel = t(DATA.categories[ev.categoryKey]).replace(/^[^\s]+\s/, "");

        return `
        <div class="timeline-item ${side}" style="--node-color: ${ep.color}">
          <div class="timeline-node" aria-hidden="true"></div>
          <article class="timeline-card glass-spotlight" data-event-id="${ev.id}" tabindex="0">
            <div class="tl-meta">
              <span class="tl-year">${ev.year}</span>
              <span class="tl-region">${regLabel} • ${catLabel}</span>
            </div>
            <h3 class="tl-title">${t(ev.title)}</h3>
            <p class="tl-desc">${t(ev.summary)}</p>
            <div class="tl-footer">
              <span>${ep.icon} ${t(ep.name)}</span>
              <span>${ui("openDossier")}</span>
            </div>
          </article>
        </div>
      `;
      })
      .join("");

    tlWrapper.querySelectorAll("[data-event-id]").forEach((card) => {
      card.addEventListener("click", () => openDossierById(card.dataset.eventId));
    });
  }

  tlSearchInput.addEventListener("input", (e) => {
    tlState.query = e.target.value;
    renderTimeline();
  });
  tlRegionSelect.addEventListener("change", (e) => {
    tlState.region = e.target.value;
    renderTimeline();
  });
  tlCategorySelect.addEventListener("change", (e) => {
    tlState.category = e.target.value;
    renderTimeline();
  });
  tlResetBtn.addEventListener("click", () => {
    tlState.era = "all";
    tlState.region = "all";
    tlState.category = "all";
    tlState.query = "";
    tlSearchInput.value = "";
    tlRegionSelect.value = "all";
    tlCategorySelect.value = "all";
    renderEraPills();
    renderTimeline();
  });

  // Historical Dossier Modal
  const dossierModal = document.getElementById("dossier-modal");
  const dossierMeta = document.getElementById("dossier-meta");
  const dossierTitle = document.getElementById("dossier-title");
  const dossierSummary = document.getElementById("dossier-summary");
  const dossierCauses = document.getElementById("dossier-causes");
  const dossierImpact = document.getElementById("dossier-impact");
  const dossierFigures = document.getElementById("dossier-figures");
  const dossierFunfact = document.getElementById("dossier-funfact");
  const dossierCloseBtn = document.getElementById("dossier-close-btn");
  const dossierPrevBtn = document.getElementById("dossier-prev-btn");
  const dossierNextBtn = document.getElementById("dossier-next-btn");

  function openDossierById(id) {
    const idx = filteredEvents.findIndex((e) => e.id === id);
    if (idx !== -1) {
      activeEventIndex = idx;
      populateDossier(filteredEvents[idx]);
    } else {
      const globalIdx = DATA.events.findIndex((e) => e.id === id);
      if (globalIdx === -1) return;
      filteredEvents = [...DATA.events];
      activeEventIndex = globalIdx;
      populateDossier(DATA.events[globalIdx]);
    }
    dossierModal.classList.add("open");
  }

  function populateDossier(ev) {
    const ep = getEpochById(ev.era);
    const regLabel = t(DATA.regions[ev.regionKey]).replace(/^[^\s]+\s/, "");
    dossierMeta.textContent = `${ev.year} • ${regLabel} • ${t(ep.name)}`;
    dossierMeta.style.color = ep.color;
    dossierTitle.textContent = t(ev.title);
    dossierSummary.textContent = t(ev.summary);
    dossierCauses.textContent = t(ev.causes);
    dossierImpact.textContent = t(ev.impact);
    dossierFigures.textContent = t(ev.figures).join(" • ");
    dossierFunfact.textContent = t(ev.funFact);

    dossierPrevBtn.disabled = activeEventIndex <= 0;
    dossierNextBtn.disabled = activeEventIndex >= filteredEvents.length - 1;
  }

  dossierPrevBtn.addEventListener("click", () => {
    if (activeEventIndex > 0) {
      activeEventIndex--;
      populateDossier(filteredEvents[activeEventIndex]);
    }
  });
  dossierNextBtn.addEventListener("click", () => {
    if (activeEventIndex < filteredEvents.length - 1) {
      activeEventIndex++;
      populateDossier(filteredEvents[activeEventIndex]);
    }
  });
  dossierCloseBtn.addEventListener("click", () => dossierModal.classList.remove("open"));
  dossierModal.addEventListener("click", (e) => {
    if (e.target === dossierModal) dossierModal.classList.remove("open");
  });

  // ========================================================================
  // 8. SECTION 3: INTERACTIVE WORLD CIVILIZATIONS MAP
  // ========================================================================
  const atlasPinsLayer = document.getElementById("atlas-pins-layer");
  const atlasInspector = document.getElementById("atlas-inspector");
  const atlasQuickChips = document.getElementById("atlas-quick-chips");
  let activeCivId = DATA.civilizations[0].id;

  function renderAtlas() {
    const svgNS = "http://www.w3.org/2000/svg";
    atlasPinsLayer.innerHTML = "";

    DATA.civilizations.forEach((civ) => {
      const isActive = civ.id === activeCivId;
      const shortName = t(civ.name).split(" (")[0];
      const g = document.createElementNS(svgNS, "g");
      g.setAttribute("class", `map-pin-group ${isActive ? "active" : ""}`);
      g.setAttribute("tabindex", "0");

      const pulse = document.createElementNS(svgNS, "circle");
      pulse.setAttribute("cx", civ.x);
      pulse.setAttribute("cy", civ.y);
      pulse.setAttribute("r", isActive ? "10" : "7");
      pulse.setAttribute("class", "map-pin-pulse");
      pulse.style.fill = civ.color;

      const core = document.createElementNS(svgNS, "circle");
      core.setAttribute("cx", civ.x);
      core.setAttribute("cy", civ.y);
      core.setAttribute("r", isActive ? "7.5" : "5.5");
      core.setAttribute("fill", civ.color);
      core.setAttribute("stroke", "#FBF3D5");
      core.setAttribute("stroke-width", isActive ? "2.4" : "1.4");
      core.setAttribute("class", "map-pin-core");

      const label = document.createElementNS(svgNS, "text");
      label.setAttribute("x", civ.x);
      label.setAttribute("y", civ.y - 12);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "map-pin-label");
      label.textContent = shortName;

      g.appendChild(pulse);
      g.appendChild(core);
      g.appendChild(label);
      g.addEventListener("click", () => selectCiv(civ.id));
      atlasPinsLayer.appendChild(g);
    });

    atlasQuickChips.innerHTML = DATA.civilizations
      .map(
        (c) =>
          `<button class="era-pill ${c.id === activeCivId ? "active" : ""}" data-civ="${c.id}" type="button">${t(c.name).split(" (")[0]}</button>`
      )
      .join("");
    atlasQuickChips.querySelectorAll("[data-civ]").forEach((btn) =>
      btn.addEventListener("click", () => selectCiv(btn.dataset.civ))
    );

    const active = DATA.civilizations.find((c) => c.id === activeCivId) || DATA.civilizations[0];
    atlasInspector.innerHTML = `
      <div>
        <div class="civ-header-tag">${active.eraTag}</div>
        <h3 class="civ-title">${t(active.name)}</h3>
        <p style="font-size: 0.92rem; color: var(--text-secondary); margin-top: 0.5rem;">${t(active.summary)}</p>

        <div class="civ-meta-grid">
          <div class="civ-meta-box">
            <small>${ui("civCapital")}</small>
            <strong>${t(active.capital)}</strong>
          </div>
          <div class="civ-meta-box">
            <small>${ui("civRiver")}</small>
            <strong>${t(active.river)}</strong>
          </div>
          <div class="civ-meta-box" style="grid-column: span 2;">
            <small>${ui("civMonument")}</small>
            <strong>${t(active.monument)}</strong>
          </div>
        </div>

        <h4 style="font-size: 0.85rem; color: var(--gold-300); margin: 0.85rem 0 0.45rem;">${ui("civLegacy")}</h4>
        <ul class="civ-list">
          ${t(active.achievements).map((a) => `<li>${a}</li>`).join("")}
        </ul>
      </div>
      <div style="font-size: 0.78rem; color: var(--text-muted); border-top: 1px solid var(--border-subtle); padding-top: 0.75rem;">
        ${ui("civFooterHint")}
      </div>
    `;
  }

  function selectCiv(id) {
    activeCivId = id;
    renderAtlas();
  }

  // ========================================================================
  // 9. SECTION 4: HALL OF ICONS & THINKERS
  // ========================================================================
  const figuresFilterBar = document.getElementById("figures-filter-bar");
  const figuresGrid = document.getElementById("figures-grid");
  let activeFigureEra = "all";

  function renderFigures() {
    const filterEras = [
      { id: "all", label: { th: "ทั้งหมด", en: "All Eras" } },
      { id: "classical", label: { th: "ยุคคลาสสิก", en: "Classical" } },
      { id: "medieval", label: { th: "ยุคกลางและสุโขทัย", en: "Medieval & Sukhothai" } },
      { id: "renaissance", label: { th: "เรอเนสซองส์และอยุธยา", en: "Renaissance & Ayutthaya" } },
      { id: "modern", label: { th: "ยุคปฏิวัติ-อุตสาหกรรม", en: "Revolutions & Modern" } },
      { id: "contemporary", label: { th: "ยุคร่วมสมัย", en: "Contemporary" } }
    ];

    figuresFilterBar.innerHTML = filterEras
      .map(
        (f) =>
          `<button class="era-pill ${activeFigureEra === f.id ? "active" : ""}" data-fig-era="${f.id}" type="button">${t(f.label)}</button>`
      )
      .join("");
    figuresFilterBar.querySelectorAll("[data-fig-era]").forEach((btn) =>
      btn.addEventListener("click", () => {
        activeFigureEra = btn.dataset.figEra;
        renderFigures();
      })
    );

    const list = DATA.figures.filter((f) => activeFigureEra === "all" || f.era === activeFigureEra);
    figuresGrid.innerHTML = list
      .map(
        (f) => `
      <article class="figure-card glass-spotlight">
        <div class="figure-head">
          <div class="figure-monogram">${f.monogram}</div>
          <div>
            <h3 class="figure-name">${t(f.name)}</h3>
            <div class="figure-role">${t(f.role)}</div>
          </div>
        </div>
        <div style="font-family: var(--font-mono); font-size: 0.74rem; color: var(--text-muted);">${t(f.span)}</div>
        <blockquote class="figure-quote">“${t(f.quote)}”</blockquote>
        <p class="figure-impact">${t(f.impact)}</p>
      </article>
    `
      )
      .join("");
  }

  // ========================================================================
  // 10. SECTION 5: INVENTIONS & DOMINO CHAINS
  // ========================================================================
  const inventionsGrid = document.getElementById("inventions-grid");
  const chainTabs = document.getElementById("chain-tabs");
  const chainSteps = document.getElementById("chain-steps");
  let activeChainId = DATA.chains[0].id;

  function renderInventions() {
    inventionsGrid.innerHTML = DATA.inventions
      .map(
        (inv) => `
      <article class="invention-card glass-spotlight">
        <div class="inv-top">
          <span class="inv-icon" aria-hidden="true">${inv.icon}</span>
          <span class="inv-year">${inv.year}</span>
        </div>
        <h3 style="font-family: var(--font-serif-th); font-size: 1.12rem; color: var(--text-primary);">${t(inv.name)}</h3>
        <div class="inv-compare">
          <div class="inv-before">
            <strong>${ui("beforeLbl")}</strong>
            ${t(inv.before)}
          </div>
          <div class="inv-after">
            <strong>${ui("afterLbl")}</strong>
            ${t(inv.after)}
          </div>
        </div>
      </article>
    `
      )
      .join("");
  }

  function renderChains() {
    chainTabs.innerHTML = DATA.chains
      .map(
        (c) =>
          `<button class="era-pill ${c.id === activeChainId ? "active" : ""}" data-chain="${c.id}" type="button">${t(c.title)}</button>`
      )
      .join("");

    chainTabs.querySelectorAll("[data-chain]").forEach((btn) =>
      btn.addEventListener("click", () => {
        activeChainId = btn.dataset.chain;
        renderChains();
      })
    );

    const activeChain = DATA.chains.find((c) => c.id === activeChainId) || DATA.chains[0];
    chainSteps.innerHTML = activeChain.steps
      .map(
        (s) => `
      <div class="chain-step">
        <div class="chain-step-num">${s.num}</div>
        <h4>${t(s.title)}</h4>
        <p>${t(s.desc)}</p>
      </div>
    `
      )
      .join("");
  }

  // ========================================================================
  // 11. SECTION 6: INTERACTIVE QUIZ
  // ========================================================================
  const quizContainer = document.getElementById("quiz-container");
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let lastSelectedOpt = null;

  function renderQuiz() {
    const total = DATA.quiz.length;
    if (quizIndex >= total) {
      let rank =
        currentLang === "th" ? "นักเดินทางข้ามเวลาฝึกหัด" : "Novice Time Traveler";
      if (quizScore >= 9) {
        rank =
          currentLang === "th"
            ? "👑 มหาปราชญ์แห่งโครนอส (Grand Historian)"
            : "👑 Grand Historian of Chronos";
      } else if (quizScore >= 7) {
        rank =
          currentLang === "th"
            ? "🏛️ ภัณฑารักษ์เอกแห่งประวัติศาสตร์โลก"
            : "🏛️ Chief Curator of World History";
      } else if (quizScore >= 5) {
        rank =
          currentLang === "th"
            ? "📜 นักจดหมายเหตุผู้รอบรู้"
            : "📜 Master Archivist";
      }

      if (quizScore >= 7) spawnCelebrationBurst();

      quizContainer.innerHTML = `
        <div class="quiz-result-box">
          <div class="quiz-rank-badge">${rank}</div>
          <h3 style="font-family: var(--font-display); font-size: 2.9rem; color: var(--gold-100); margin-bottom: 0.4rem;">
            ${quizScore} / ${total} ${ui("qScoreUnit")}
          </h3>
          <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">
            ${
              currentLang === "th"
                ? `คุณพิชิตแบบทดสอบประวัติศาสตร์โลกได้ ${(quizScore / total) * 100}%`
                : `You achieved ${(quizScore / total) * 100}% mastery across world history`
            }
          </p>
          <button id="quiz-restart-btn" class="btn-primary" type="button">${ui("qRestart")}</button>
        </div>
      `;
      document.getElementById("quiz-restart-btn").addEventListener("click", () => {
        quizIndex = 0;
        quizScore = 0;
        quizAnswered = false;
        lastSelectedOpt = null;
        renderQuiz();
      });
      return;
    }

    const q = DATA.quiz[quizIndex];
    const pct = (quizIndex / total) * 100;
    const opts = t(q.options);

    quizContainer.innerHTML = `
      <div class="quiz-header-bar">
        <span>QUESTION ${quizIndex + 1} OF ${total}</span>
        <span>SCORE: ${quizScore}</span>
      </div>
      <div class="quiz-progress-track">
        <div class="quiz-progress-fill" style="width: ${pct}%"></div>
      </div>
      <h3 class="quiz-question-text">${t(q.q)}</h3>
      <div class="quiz-options">
        ${opts
          .map(
            (opt, idx) =>
              `<button class="quiz-opt-btn" data-opt="${idx}" type="button">${String.fromCharCode(65 + idx)}. ${opt}</button>`
          )
          .join("")}
      </div>
      <div id="quiz-feedback-area"></div>
    `;

    quizContainer.querySelectorAll(".quiz-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleQuizAnswer(Number(btn.dataset.opt)));
    });

    if (quizAnswered && lastSelectedOpt !== null) {
      showQuizFeedback(lastSelectedOpt, false);
    }
  }

  function handleQuizAnswer(selectedIdx) {
    if (quizAnswered) return;
    quizAnswered = true;
    lastSelectedOpt = selectedIdx;
    showQuizFeedback(selectedIdx, true);
  }

  function showQuizFeedback(selectedIdx, updateScore) {
    const q = DATA.quiz[quizIndex];
    const buttons = quizContainer.querySelectorAll(".quiz-opt-btn");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.answer) btn.classList.add("correct");
      else if (idx === selectedIdx) btn.classList.add("wrong");
    });

    const isRight = selectedIdx === q.answer;
    if (isRight && updateScore) quizScore++;

    const feedbackArea = document.getElementById("quiz-feedback-area");
    feedbackArea.innerHTML = `
      <div class="quiz-feedback">
        <strong style="color: ${isRight ? "#3ab795" : "#e07a5f"};">
          ${isRight ? ui("qCorrect") : ui("qWrong")}
        </strong>
        <p style="margin-top: 0.35rem;">${t(q.explain)}</p>
      </div>
      <div class="quiz-actions">
        <button id="quiz-next-btn" class="btn-primary" type="button">
          ${quizIndex === DATA.quiz.length - 1 ? ui("qFinish") : ui("qNext")}
        </button>
      </div>
    `;

    document.getElementById("quiz-next-btn").addEventListener("click", () => {
      quizIndex++;
      quizAnswered = false;
      lastSelectedOpt = null;
      renderQuiz();
    });
  }

  // ========================================================================
  // 12. GLOBAL INSTANT SEARCH MODAL
  // ========================================================================
  const searchModal = document.getElementById("search-modal");
  const openSearchBtn = document.getElementById("open-search-btn");
  const searchCloseBtn = document.getElementById("search-close-btn");
  const globalSearchInput = document.getElementById("global-search-input");
  const globalSearchResults = document.getElementById("global-search-results");

  function openSearchModal() {
    searchModal.classList.add("open");
    setTimeout(() => globalSearchInput.focus(), 80);
    renderGlobalSearchResults(globalSearchInput.value);
  }

  function renderGlobalSearchResults(rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    const matches = [];

    DATA.events.forEach((ev) => {
      const text = `${ev.title.th} ${ev.title.en} ${ev.year} ${ev.summary.th} ${ev.summary.en}`.toLowerCase();
      if (!q || text.includes(q)) {
        const regLabel = t(DATA.regions[ev.regionKey]).replace(/^[^\s]+\s/, "");
        matches.push({
          type: currentLang === "th" ? "เหตุการณ์" : "Event",
          title: t(ev.title),
          sub: `${ev.year} • ${regLabel}`,
          action: () => openDossierById(ev.id)
        });
      }
    });

    DATA.civilizations.forEach((c) => {
      const text = `${c.name.th} ${c.name.en} ${c.capital.th} ${c.capital.en}`.toLowerCase();
      if (!q || text.includes(q)) {
        matches.push({
          type: currentLang === "th" ? "อารยธรรม" : "Civilization",
          title: t(c.name),
          sub: c.eraTag,
          action: () => {
            selectCiv(c.id);
            document.getElementById("atlas").scrollIntoView({ behavior: "smooth" });
          }
        });
      }
    });

    DATA.figures.forEach((f) => {
      const text = `${f.name.th} ${f.name.en} ${f.role.th} ${f.role.en}`.toLowerCase();
      if (!q || text.includes(q)) {
        matches.push({
          type: currentLang === "th" ? "บุคคลสำคัญ" : "Icon",
          title: t(f.name),
          sub: t(f.role),
          action: () => {
            activeFigureEra = "all";
            renderFigures();
            document.getElementById("figures").scrollIntoView({ behavior: "smooth" });
          }
        });
      }
    });

    const sliced = matches.slice(0, 12);
    if (sliced.length === 0) {
      globalSearchResults.innerHTML = `<p style="color: var(--text-muted); padding: 1rem 0;">${
        currentLang === "th" ? `ไม่พบผลลัพธ์สำหรับ "${rawQuery}"` : `No results for "${rawQuery}"`
      }</p>`;
      return;
    }

    globalSearchResults.innerHTML = sliced
      .map(
        (m, i) => `
      <div class="search-result-row" data-sr-idx="${i}">
        <div>
          <div style="font-weight: 600; color: var(--text-primary);">${m.title}</div>
          <div style="font-size: 0.78rem; color: var(--text-muted);">${m.sub}</div>
        </div>
        <span class="mini-tag">${m.type}</span>
      </div>
    `
      )
      .join("");

    globalSearchResults.querySelectorAll("[data-sr-idx]").forEach((row) => {
      row.addEventListener("click", () => {
        searchModal.classList.remove("open");
        sliced[Number(row.dataset.srIdx)].action();
      });
    });
  }

  openSearchBtn.addEventListener("click", openSearchModal);
  searchCloseBtn.addEventListener("click", () => searchModal.classList.remove("open"));
  searchModal.addEventListener("click", (e) => {
    if (e.target === searchModal) searchModal.classList.remove("open");
  });
  globalSearchInput.addEventListener("input", (e) => renderGlobalSearchResults(e.target.value));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      dossierModal.classList.remove("open");
      searchModal.classList.remove("open");
    } else if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
      e.preventDefault();
      openSearchModal();
    }
  });

  // ========================================================================
  // 13. BILINGUAL SWITCHER (TH / EN)
  // ========================================================================
  const langThBtn = document.getElementById("lang-th-btn");
  const langEnBtn = document.getElementById("lang-en-btn");

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("chronos_lang", lang);
    document.documentElement.lang = lang;

    langThBtn.classList.toggle("active", lang === "th");
    langEnBtn.classList.toggle("active", lang === "en");

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = ui(key);
    });

    tlSearchInput.placeholder = ui("tlSearchPlaceholder");
    globalSearchInput.placeholder = ui("searchModalPlaceholder");

    renderSelectOptions();
    renderEpochs();
    renderEraPills();
    renderTimeline();
    renderAtlas();
    renderFigures();
    renderInventions();
    renderChains();
    renderQuiz();
    updateScrollUI();

    if (dossierModal.classList.contains("open") && filteredEvents[activeEventIndex]) {
      populateDossier(filteredEvents[activeEventIndex]);
    }
    if (searchModal.classList.contains("open")) {
      renderGlobalSearchResults(globalSearchInput.value);
    }
  }

  langThBtn.addEventListener("click", () => applyLanguage("th"));
  langEnBtn.addEventListener("click", () => applyLanguage("en"));

  // ========================================================================
  // INITIALIZE EVERYTHING
  // ========================================================================
  applyLanguage(currentLang);
  runIntroSequence();
})();
