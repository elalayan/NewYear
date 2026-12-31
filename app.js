(() => {
  "use strict";

  const CONFIG = window.STORY_CONFIG;
  if (!CONFIG) {
    console.error("STORY_CONFIG не найден. Проверь подключение config.js.");
    return;
  }

  /* ==================== TELEGRAM MINI APP + HAPTICS ==================== */

  const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;

  const haptic = {
    enabled: Boolean(CONFIG.effects && CONFIG.effects.haptics),
    light() {
      if (!this.enabled) return;
      try {
        if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("light");
        else if (navigator.vibrate) navigator.vibrate(10);
      } catch (_) {}
    },
    soft() {
      if (!this.enabled) return;
      try {
        if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("soft");
        else if (navigator.vibrate) navigator.vibrate(8);
      } catch (_) {}
    },
    medium() {
      if (!this.enabled) return;
      try {
        if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("medium");
        else if (navigator.vibrate) navigator.vibrate(18);
      } catch (_) {}
    },
    select() {
      if (!this.enabled) return;
      try {
        if (tg && tg.HapticFeedback) tg.HapticFeedback.selectionChanged();
        else if (navigator.vibrate) navigator.vibrate(8);
      } catch (_) {}
    },
    success() {
      if (!this.enabled) return;
      try {
        if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred("success");
        else if (navigator.vibrate) navigator.vibrate([16, 40, 26]);
      } catch (_) {}
    },
  };

  function syncSafeAreas() {
    if (!tg) return;
    try {
      const sa = tg.safeAreaInset || {};
      const csa = tg.contentSafeAreaInset || {};
      const top = (Number(sa.top) || 0) + (Number(csa.top) || 0);
      const bottom = (Number(sa.bottom) || 0) + (Number(csa.bottom) || 0);
      if (top > 0) {
        document.documentElement.style.setProperty("--safe-top", `${top}px`);
      }
      if (bottom > 0) {
        document.documentElement.style.setProperty("--safe-bottom", `${bottom}px`);
      }
    } catch (_) {}
  }

  function syncViewportHeight() {
    const winH = window.innerHeight || 0;
    const tgH = tg
      ? Math.max(Number(tg.viewportHeight) || 0, Number(tg.viewportStableHeight) || 0)
      : 0;
    const h = Math.max(winH, tgH);
    if (h > 0) {
      document.documentElement.style.setProperty("--app-height", `${h}px`);
    }
    syncSafeAreas();
  }

  function ensureFullscreen() {
    if (!tg) return;
    try {
      if (typeof tg.expand === "function") tg.expand();
      if (typeof tg.requestFullscreen === "function" && !tg.isFullscreen) {
        tg.requestFullscreen();
      }
      if (typeof tg.lockOrientation === "function") {
        tg.lockOrientation();
      }
    } catch (_) {}
  }

  function initTelegram() {
    syncViewportHeight();
    window.addEventListener("resize", syncViewportHeight);

    if (!tg) return;
    try {
      tg.ready();
      ensureFullscreen();
      if (typeof tg.setHeaderColor === "function") tg.setHeaderColor("#191016");
      if (typeof tg.setBackgroundColor === "function") tg.setBackgroundColor("#191016");
      if (typeof tg.disableVerticalSwipes === "function") tg.disableVerticalSwipes();

      if (typeof tg.onEvent === "function") {
        tg.onEvent("viewportChanged", syncViewportHeight);
        tg.onEvent("fullscreenChanged", () => {
          syncSafeAreas();
          syncViewportHeight();
        });
        tg.onEvent("safeAreaChanged", syncSafeAreas);
        tg.onEvent("contentSafeAreaChanged", syncSafeAreas);
      }

      // Повторный вызов после анимации открытия окна Mini App в Telegram (Android / iOS)
      setTimeout(() => {
        ensureFullscreen();
        syncViewportHeight();
      }, 160);
      setTimeout(() => {
        ensureFullscreen();
        syncViewportHeight();
      }, 500);

      if (tg.BackButton) {
        tg.BackButton.onClick(handleBackAction);
      }
    } catch (_) {}
  }

  function updateTelegramBackButton() {
    if (!tg || !tg.BackButton) return;
    try {
      const shouldShow =
        !els.lightbox.hidden ||
        !els.galleryModal.hidden ||
        state.screen !== "intro";
      if (shouldShow) tg.BackButton.show();
      else tg.BackButton.hide();
    } catch (_) {}
  }

  /* ==================== ССЫЛКИ НА DOM-ЭЛЕМЕНТЫ ==================== */

  const els = {
    screenIntro: document.getElementById("screen-intro"),
    screenStory: document.getElementById("screen-story"),
    screenFinale: document.getElementById("screen-finale"),

    introBadge: document.getElementById("intro-badge"),
    introTitle: document.getElementById("intro-title"),
    introSubtitle: document.getElementById("intro-subtitle"),
    introBtnLabel: document.getElementById("intro-btn-label"),
    introHint: document.getElementById("intro-hint"),
    btnStart: document.getElementById("btn-start"),

    storyProgress: document.getElementById("story-progress"),
    sceneChapter: document.getElementById("scene-chapter"),
    sceneCounter: document.getElementById("scene-counter"),
    sceneCopy: document.getElementById("scene-copy"),
    sceneTitle: document.getElementById("scene-title"),
    sceneText: document.getElementById("scene-text"),
    polaroidStage: document.getElementById("polaroid-stage"),
    btnPrev: document.getElementById("btn-prev"),
    btnNext: document.getElementById("btn-next"),
    btnNextLabel: document.getElementById("btn-next-label"),

    envelopeView: document.getElementById("envelope-view"),
    envelopeTrigger: document.getElementById("envelope-trigger"),
    finalePrompt: document.getElementById("finale-prompt"),
    finaleTitle: document.getElementById("finale-title"),
    finaleHint: document.getElementById("finale-hint"),
    waxSealLetter: document.getElementById("wax-seal-letter"),

    letterView: document.getElementById("letter-view"),
    letterDate: document.getElementById("letter-date"),
    letterGreeting: document.getElementById("letter-greeting"),
    letterBody: document.getElementById("letter-body"),
    letterSignature: document.getElementById("letter-signature"),
    btnCelebrate: document.getElementById("btn-celebrate"),
    btnCelebrateLabel: document.getElementById("btn-celebrate-label"),
    btnGallery: document.getElementById("btn-gallery"),
    btnGalleryLabel: document.getElementById("btn-gallery-label"),
    btnReplay: document.getElementById("btn-replay"),
    btnReplayLabel: document.getElementById("btn-replay-label"),

    lightbox: document.getElementById("lightbox"),
    lightboxCounter: document.getElementById("lightbox-counter"),
    lightboxClose: document.getElementById("lightbox-close"),
    lightboxMediaWrap: document.getElementById("lightbox-media-wrap"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxDate: document.getElementById("lightbox-date"),
    lightboxNote: document.getElementById("lightbox-note"),
    lightboxPrev: document.getElementById("lightbox-prev"),
    lightboxNext: document.getElementById("lightbox-next"),
    lightboxSound: document.getElementById("lightbox-sound"),
    lightboxSoundIcon: document.getElementById("lightbox-sound-icon"),
    lightboxSoundLabel: document.getElementById("lightbox-sound-label"),

    galleryModal: document.getElementById("gallery-modal"),
    galleryClose: document.getElementById("gallery-close"),
    galleryGrid: document.getElementById("gallery-grid"),

    snowCanvas: document.getElementById("snow-canvas"),
    fireworksCanvas: document.getElementById("fireworks-canvas"),
  };

  /* ==================== СОСТОЯНИЕ ПРИЛОЖЕНИЯ ==================== */

  const allCards = [];
  CONFIG.scenes.forEach((scene, sceneIndex) => {
    (scene.cards || []).forEach((card, cardIndex) => {
      allCards.push({
        ...card,
        sceneIndex,
        cardIndex,
        globalIndex: allCards.length,
      });
    });
  });

  const state = {
    screen: "intro", // "intro" | "story" | "finale"
    sceneIndex: 0,
    envelopeOpened: false,
    lightboxIndex: -1,
    lightboxVideoEl: null,
    popTimers: [],
    stageDemoCanvases: [],
    lightboxDemoCleanup: null,
  };

  /* ==================== АНИМИРОВАННОЕ ДЕМО-ВИДЕО ==================== */
  // Показывает красивую живую анимацию внутри полароида, пока не добавлен реальный .mp4 файл.

  function attachDemoVideoCanvas(container, theme = "sparklers", isLarge = false) {
    const canvas = document.createElement("canvas");
    const size = isLarge ? 420 : 260;
    canvas.width = size;
    canvas.height = size;
    container.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    const particles = Array.from({ length: isLarge ? 42 : 26 }, () => ({
      x: Math.random() * size,
      y: Math.random() * size,
      r: 1.5 + Math.random() * (isLarge ? 5.5 : 3.5),
      vx: (Math.random() - 0.5) * 0.7,
      vy: -(0.35 + Math.random() * 0.9),
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.65,
    }));

    let rafId = 0;
    const startTime = performance.now();

    function drawHeart(x, y, r, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(0, r * 0.35);
      ctx.bezierCurveTo(-r, -r * 0.45, -r * 0.55, -r * 1.2, 0, -r * 0.45);
      ctx.bezierCurveTo(r * 0.55, -r * 1.2, r, -r * 0.45, 0, r * 0.35);
      ctx.fill();
      ctx.restore();
    }

    function render(now) {
      const t = (now - startTime) * 0.001;
      const grad = ctx.createLinearGradient(0, 0, size, size);

      if (theme === "snowglow") {
        grad.addColorStop(0, "#291c30");
        grad.addColorStop(0.55, "#603c52");
        grad.addColorStop(1, "#cfa08b");
      } else if (theme === "hearts") {
        grad.addColorStop(0, "#462030");
        grad.addColorStop(0.55, "#8d4459");
        grad.addColorStop(1, "#e8b39a");
      } else {
        grad.addColorStop(0, "#351d29");
        grad.addColorStop(0.55, "#78424d");
        grad.addColorStop(1, "#e2ad85");
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Мягкое пульсирующее свечение в центре
      const pulse = 0.78 + Math.sin(t * 1.8) * 0.16;
      const radial = ctx.createRadialGradient(
        size * 0.5,
        size * 0.46,
        size * 0.04,
        size * 0.5,
        size * 0.46,
        size * 0.48 * pulse
      );
      radial.addColorStop(0, "rgba(255, 240, 212, 0.52)");
      radial.addColorStop(0.6, "rgba(244, 174, 166, 0.18)");
      radial.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, size, size);

      // Частицы
      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 1.3 + p.phase) * 0.35;
        p.y += theme === "snowglow" ? Math.abs(p.vy) * 0.7 : p.vy;

        if (p.y < -16) {
          p.y = size + 16;
          p.x = Math.random() * size;
        } else if (p.y > size + 16) {
          p.y = -16;
          p.x = Math.random() * size;
        }
        if (p.x < -16) p.x = size + 16;
        if (p.x > size + 16) p.x = -16;

        const twinkle = 0.45 + 0.55 * Math.sin(t * 2.8 + p.phase);
        if (theme === "hearts") {
          drawHeart(p.x, p.y, p.r * 1.75, "#ffe9dc", p.alpha * twinkle);
        } else {
          ctx.save();
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.fillStyle = theme === "snowglow" ? "#fff8ee" : "#ffe5b8";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Нежная надпись внизу демо-видео
      ctx.save();
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255, 245, 232, 0.9)";
      ctx.font = `${isLarge ? 18 : 12}px Georgia, serif`;
      ctx.fillText("ДЕМО-ВИДЕО", size / 2, size * 0.78);
      ctx.fillStyle = "rgba(255, 233, 212, 0.72)";
      ctx.font = `${isLarge ? 13 : 9.5}px sans-serif`;
      ctx.fillText("Добавь свой .mp4 в media/", size / 2, size * 0.85);
      ctx.restore();

      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }

  /* ==================== ФОНОВЫЙ СНЕГ И ЗВЁЗДЫ ==================== */

  function initSnowAndStars() {
    if (!CONFIG.effects || !CONFIG.effects.snowAndStars) return;
    const canvas = els.snowCanvas;
    const ctx = canvas.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = 1;

    const stars = [];
    const flakes = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars.length = 0;
      for (let i = 0; i < 46; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.74,
          r: 0.7 + Math.random() * 1.6,
          isSparkle: i % 5 === 0,
          phase: Math.random() * Math.PI * 2,
          speed: 0.9 + Math.random() * 1.9,
        });
      }

      flakes.length = 0;
      for (let i = 0; i < 48; i++) {
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.1 + Math.random() * 2.8,
          isCrystal: i % 7 === 0,
          rot: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.015,
          vy: 0.28 + Math.random() * 0.72,
          drift: 0.22 + Math.random() * 0.62,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.22 + Math.random() * 0.52,
        });
      }
    }

    resize();
    window.addEventListener("resize", resize);

    function drawFourPointStar(x, y, size, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = `rgba(255, 236, 200, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(0, 0, size, 0);
      ctx.quadraticCurveTo(0, 0, 0, size);
      ctx.quadraticCurveTo(0, 0, -size, 0);
      ctx.quadraticCurveTo(0, 0, 0, -size);
      ctx.fill();
      ctx.restore();
    }

    function drawCrystalFlake(x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(255, 246, 238, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 0.85;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    }

    function tick(now) {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Мерцающие новогодние звёздочки
      for (const s of stars) {
        const a = 0.16 + 0.68 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        if (s.isSparkle) {
          drawFourPointStar(s.x, s.y, s.r * 3.1, a);
        } else {
          ctx.fillStyle = `rgba(255, 232, 198, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Падающий мягкий снег и снежинки
      for (const f of flakes) {
        f.y += f.vy;
        f.x += Math.sin(t * 0.72 + f.phase) * f.drift;
        f.rot += f.rotSpeed;
        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        if (f.isCrystal) {
          drawCrystalFlake(f.x, f.y, f.r * 1.9, f.rot, f.alpha * 0.85);
        } else {
          ctx.fillStyle = `rgba(255, 244, 236, ${f.alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ==================== САЛЮТ, ИСКРЫ И ТЁПЛОЕ КОНФЕТТИ ==================== */

  const fireworks = (() => {
    const canvas = els.fireworksCanvas;
    const ctx = canvas.getContext("2d");
    const sparks = [];
    const confetti = [];
    const palette = ["#ffe6bc", "#f7b3bd", "#ffd3a3", "#fff7ec", "#e6859b", "#f8c98e"];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let running = false;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    function startLoop() {
      if (running) return;
      running = true;
      requestAnimationFrame(step);
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      // Искры салюта
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // Мягкое ядро искры
        ctx.fillStyle = "#fffaf2";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Нежные лепестки конфетти
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.vy += 0.045;
        c.vx *= 0.99;
        c.x += c.vx + Math.sin(c.tilt) * 0.45;
        c.y += c.vy;
        c.tilt += c.tiltSpeed;
        c.life -= c.decay;

        if (c.life <= 0 || c.y > height + 30) {
          confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.min(1, c.life * 1.4);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.tilt);
        ctx.fillStyle = c.color;
        const flip = Math.cos(c.tilt * 1.8);
        ctx.fillRect(-c.w / 2, (-c.h * flip) / 2, c.w, c.h * flip);
        ctx.restore();
      }

      if (sparks.length > 0 || confetti.length > 0) {
        requestAnimationFrame(step);
      } else {
        running = false;
      }
    }

    function burst(x, y, options = {}) {
      const count = options.count || 36;
      const power = options.power || 5.2;
      const includeConfetti = options.confetti !== false;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = (0.35 + Math.random() * 0.85) * power;
        sparks.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          drag: 0.955,
          gravity: 0.055,
          size: 1.5 + Math.random() * 1.8,
          life: 0.85 + Math.random() * 0.35,
          decay: 0.013 + Math.random() * 0.01,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }

      if (includeConfetti) {
        const confettiCount = options.confettiCount || 18;
        for (let i = 0; i < confettiCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.2 + Math.random() * 3.4;
          confetti.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.6,
            w: 5 + Math.random() * 5,
            h: 3 + Math.random() * 4,
            tilt: Math.random() * Math.PI * 2,
            tiltSpeed: 0.06 + Math.random() * 0.08,
            life: 1.2 + Math.random() * 0.6,
            decay: 0.008 + Math.random() * 0.005,
            color: palette[Math.floor(Math.random() * palette.length)],
          });
        }
      }

      startLoop();
    }

    function microSparkle(x, y) {
      burst(x, y, { count: 10, power: 2.3, confetti: false });
    }

    function salute() {
      if (!CONFIG.effects || !CONFIG.effects.fireworksOnFinale) return;
      const points = [
        [0.5, 0.28, 0],
        [0.24, 0.34, 320],
        [0.76, 0.32, 620],
        [0.38, 0.22, 1050],
        [0.64, 0.26, 1450],
      ];

      points.forEach(([rx, ry, delay]) => {
        setTimeout(() => {
          burst(width * rx, height * ry, { count: 40, power: 5.5, confettiCount: 22 });
          haptic.light();
        }, delay);
      });
    }

    return { burst, microSparkle, salute };
  })();

  /* ==================== НАПОЛНЕНИЕ СТАТИЧНЫХ ТЕКСТОВ ==================== */

  function hydrateStaticContent() {
    document.title = `С Новым 2027 годом, ${CONFIG.recipientName} ✨`;

    // Экран приветствия
    els.introBadge.textContent = CONFIG.intro.badge;
    els.introTitle.textContent = CONFIG.intro.title;
    els.introSubtitle.textContent = CONFIG.intro.subtitle;
    els.introBtnLabel.textContent = CONFIG.intro.buttonText;
    els.introHint.textContent = CONFIG.intro.hint;

    // Сегменты прогресс-бара
    els.storyProgress.innerHTML = "";
    CONFIG.scenes.forEach((scene, idx) => {
      const seg = document.createElement("button");
      seg.type = "button";
      seg.className = "progress-seg";
      seg.setAttribute("aria-label", `${scene.chapter || `Шаг ${idx + 1}`}`);
      seg.innerHTML = `<span class="progress-seg__fill"></span>`;
      seg.addEventListener("click", () => {
        if (idx !== state.sceneIndex) {
          haptic.select();
          renderScene(idx);
        }
      });
      els.storyProgress.appendChild(seg);
    });

    // Финал — конверт и письмо
    els.finalePrompt.textContent = CONFIG.finale.envelopePrompt;
    els.finaleTitle.textContent = CONFIG.finale.envelopeTitle;
    els.finaleHint.textContent = CONFIG.finale.envelopeHint;
    els.waxSealLetter.textContent = CONFIG.finale.sealLetter || "♥";

    els.letterDate.textContent = CONFIG.finale.letterDate;
    els.letterGreeting.textContent = CONFIG.finale.letterGreeting;
    els.letterBody.innerHTML = "";
    (CONFIG.finale.letterParagraphs || []).forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      els.letterBody.appendChild(p);
    });
    els.letterSignature.textContent = CONFIG.finale.letterSignature;

    els.btnCelebrateLabel.textContent = CONFIG.finale.celebrateButton;
    els.btnGalleryLabel.textContent = CONFIG.finale.galleryButton;
    els.btnReplayLabel.textContent = CONFIG.finale.replayButton;
  }

  /* ==================== ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ ==================== */

  function switchScreen(target) {
    const map = {
      intro: els.screenIntro,
      story: els.screenStory,
      finale: els.screenFinale,
    };

    if (state.screen === "story" && target !== "story") {
      cleanupStageMedia();
    }

    state.screen = target;

    Object.entries(map).forEach(([key, el]) => {
      if (key === target) {
        el.hidden = false;
        // Форсируем reflow для плавного CSS-перехода
        void el.offsetWidth;
        el.classList.add("is-active");
      } else {
        el.classList.remove("is-active");
        setTimeout(() => {
          if (state.screen !== key) el.hidden = true;
        }, 420);
      }
    });

    updateTelegramBackButton();
  }

  /* ==================== ПОЛАРОИДЫ И ПОШАГОВЫЕ СЦЕНЫ ==================== */

  function cleanupStageMedia() {
    state.popTimers.forEach((id) => clearTimeout(id));
    state.popTimers = [];

    state.stageDemoCanvases.forEach((stop) => stop());
    state.stageDemoCanvases = [];

    els.polaroidStage.querySelectorAll("video").forEach((v) => {
      try {
        v.pause();
        v.removeAttribute("src");
        v.load();
      } catch (_) {}
    });
  }

  function pauseStageVideos() {
    els.polaroidStage.querySelectorAll("video").forEach((v) => {
      try { v.pause(); } catch (_) {}
    });
  }

  function resumeStageVideos() {
    els.polaroidStage.querySelectorAll("video").forEach((v) => {
      v.play().catch(() => {});
    });
  }

  function getPolaroidLayout(count, stageW, stageH) {
    const safeW = Math.max(stageW, 280);
    const safeH = Math.max(stageH, 230);

    if (count === 1) {
      const w = Math.round(Math.min(218, safeW * 0.64, (safeH - 44) * 0.68));
      return [
        { x: "50%", y: "50%", rot: "-2.2deg", startRot: "-10deg", tapeRot: "-2deg", z: 3, w },
      ];
    }

    if (count === 2) {
      const w = Math.round(Math.max(128, Math.min(172, safeW * 0.47, (safeH - 40) * 0.47)));
      return [
        { x: "31%", y: "32%", rot: "-5.5deg", startRot: "-15deg", tapeRot: "-4deg", z: 2, w },
        { x: "69%", y: "68%", rot: "4.8deg", startRot: "14deg", tapeRot: "3deg", z: 3, w },
      ];
    }

    if (count === 3) {
      const w = Math.round(Math.max(106, Math.min(140, safeW * 0.4, (safeH - 36) * 0.36)));
      return [
        { x: "27%", y: "26%", rot: "-5.4deg", startRot: "-15deg", tapeRot: "-4deg", z: 2, w },
        { x: "73%", y: "27%", rot: "5deg", startRot: "14deg", tapeRot: "4deg", z: 2, w },
        { x: "50%", y: "75%", rot: "-1.5deg", startRot: "8deg", tapeRot: "1.5deg", z: 4, w },
      ];
    }

    // 4 и более карточек — компактная романтичная сетка 2x2
    const w = Math.round(Math.max(104, Math.min(138, safeW * 0.39, (safeH - 44) * 0.38)));
    const presets = [
      { x: "29%", y: "31%", rot: "-5.5deg", startRot: "-15deg", tapeRot: "-3deg", z: 2, w },
      { x: "71%", y: "33%", rot: "5deg", startRot: "14deg", tapeRot: "3deg", z: 2, w },
      { x: "30%", y: "70%", rot: "3.5deg", startRot: "12deg", tapeRot: "-2deg", z: 3, w },
      { x: "70%", y: "68%", rot: "-4.5deg", startRot: "-13deg", tapeRot: "2deg", z: 4, w },
    ];
    return Array.from({ length: count }, (_, i) => presets[i % presets.length]);
  }

  function createMediaFallback(mediaWrap, label) {
    const fb = document.createElement("div");
    fb.className = "media-fallback";
    fb.innerHTML = `<strong>Медиа не найдено</strong><span style="margin-top:4px;opacity:.8">${label}</span>`;
    mediaWrap.appendChild(fb);
  }

  function createPolaroidCard(card, layout, globalIndex) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "polaroid-card";
    btn.style.setProperty("--x", layout.x);
    btn.style.setProperty("--y", layout.y);
    btn.style.setProperty("--rot", layout.rot);
    btn.style.setProperty("--start-rot", layout.startRot);
    btn.style.setProperty("--tape-rot", layout.tapeRot);
    btn.style.setProperty("--z", String(layout.z));
    btn.style.setProperty("--card-w", `${layout.w}px`);
    btn.setAttribute("aria-label", `${card.caption || "Воспоминание"} — открыть ближе`);

    const tape = document.createElement("span");
    tape.className = "polaroid-tape";
    tape.setAttribute("aria-hidden", "true");
    btn.appendChild(tape);

    const mediaWrap = document.createElement("div");
    mediaWrap.className = "polaroid-media";

    const isVideo = card.type === "video";
    const isDemoVideo = isVideo && (card.demoVideo || !card.src);

    if (isDemoVideo) {
      const stopDemo = attachDemoVideoCanvas(mediaWrap, card.demoTheme || "sparklers", false);
      state.stageDemoCanvases.push(stopDemo);
    } else if (isVideo) {
      const video = document.createElement("video");
      video.src = !card.poster && !card.src.includes("#") ? `${card.src}#t=0.001` : card.src;
      if (card.poster) video.poster = card.poster;
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      if (card.focus) video.style.objectPosition = card.focus;
      video.preload = "metadata";
      video.addEventListener("error", () => {
        video.remove();
        createMediaFallback(mediaWrap, card.src);
      });
      mediaWrap.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = card.src;
      img.alt = card.caption || "Фотография";
      img.loading = "eager";
      img.decoding = "async";
      if (card.focus) img.style.objectPosition = card.focus;
      img.addEventListener("error", () => {
        img.remove();
        createMediaFallback(mediaWrap, card.src);
      });
      mediaWrap.appendChild(img);
    }

    if (isVideo) {
      const badge = document.createElement("span");
      badge.className = "media-badge";
      badge.innerHTML = `<span class="media-badge-dot"></span><span>${isDemoVideo ? "Демо-видео" : "Видео"}</span>`;
      mediaWrap.appendChild(badge);

      const soundChip = document.createElement("span");
      soundChip.className = "media-sound-chip";
      soundChip.setAttribute("aria-hidden", "true");
      soundChip.textContent = "🔊";
      mediaWrap.appendChild(soundChip);
    }

    btn.appendChild(mediaWrap);

    const footer = document.createElement("div");
    footer.className = "polaroid-footer";

    const caption = document.createElement("p");
    caption.className = "polaroid-caption";
    caption.textContent = card.caption || "";
    footer.appendChild(caption);

    if (card.date) {
      const dateEl = document.createElement("span");
      dateEl.className = "polaroid-date";
      dateEl.textContent = card.date;
      footer.appendChild(dateEl);
    }

    btn.appendChild(footer);

    btn.addEventListener("click", () => {
      haptic.light();
      openLightbox(globalIndex);
    });

    return btn;
  }

  function renderScene(index) {
    const scenes = CONFIG.scenes;
    const clamped = Math.max(0, Math.min(index, scenes.length - 1));
    state.sceneIndex = clamped;
    const scene = scenes[clamped];

    // Настроение фонового свечения
    document.body.dataset.mood = scene.mood || "rose";

    // Прогресс-бар
    const segs = els.storyProgress.querySelectorAll(".progress-seg");
    segs.forEach((seg, i) => {
      seg.classList.toggle("is-passed", i < clamped);
      seg.classList.toggle("is-current", i === clamped);
    });

    // Заголовки и текст с анимацией появления
    els.sceneChapter.textContent = scene.tag
      ? `${scene.chapter} • ${scene.tag}`
      : scene.chapter || "";
    els.sceneCounter.textContent = `${String(clamped + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
    els.sceneTitle.textContent = scene.title || "";
    els.sceneText.textContent = scene.text || "";

    els.sceneCopy.classList.remove("is-entering");
    void els.sceneCopy.offsetWidth;
    els.sceneCopy.classList.add("is-entering");

    // Кнопки навигации
    els.btnPrev.disabled = clamped === 0;
    const isLast = clamped === scenes.length - 1;
    els.btnNextLabel.textContent = isLast ? "Открыть письмо ✨" : "Дальше";

    // Очищаем старые карточки и рендерим всплывающие полароиды
    cleanupStageMedia();
    els.polaroidStage.innerHTML = "";

    const cards = scene.cards || [];
    const rect = els.polaroidStage.getBoundingClientRect();
    const layouts = getPolaroidLayout(cards.length, rect.width, rect.height);

    const cardEls = cards.map((card, i) => {
      const globalCard = allCards.find(
        (c) => c.sceneIndex === clamped && c.cardIndex === i
      );
      const cardEl = createPolaroidCard(
        card,
        layouts[i],
        globalCard ? globalCard.globalIndex : 0
      );
      els.polaroidStage.appendChild(cardEl);
      return cardEl;
    });

    // Поочерёдное «всплытие» карточек с мягкой вибрацией и искорками
    cardEls.forEach((cardEl, i) => {
      const delay = 220 + i * 360;
      const timerId = setTimeout(() => {
        cardEl.classList.add("is-popped");
        haptic.soft();

        // Запуск превью видео (безопасно для iOS: muted + playsinline)
        const vid = cardEl.querySelector("video");
        if (vid) {
          vid.play().catch(() => {});
        }

        // Лёгкая вспышка тёплых искорок в центре появившегося полароида
        const box = cardEl.getBoundingClientRect();
        if (box.width > 0) {
          fireworks.microSparkle(box.left + box.width / 2, box.top + box.height * 0.45);
        }
      }, delay);

      state.popTimers.push(timerId);
    });

    // Плавно предзагружаем фото следующей главы, чтобы перелистывание было мгновенным
    preloadScenePhotos(clamped + 1);
  }

  function preloadScenePhotos(sceneIdx) {
    const nextScene = CONFIG.scenes[sceneIdx];
    if (!nextScene || !nextScene.cards) return;
    nextScene.cards.forEach((card) => {
      if (card.type !== "video" && card.src) {
        const img = new Image();
        img.src = card.src;
      }
    });
  }

  /* ==================== ФИНАЛЬНЫЙ КОНВЕРТ И ПИСЬМО ==================== */

  function openFinaleScreen() {
    document.body.dataset.mood = "starlight";
    if (!state.envelopeOpened) {
      els.envelopeView.hidden = false;
      els.letterView.hidden = true;
      els.envelopeTrigger.classList.remove("is-opening");
      els.envelopeTrigger.disabled = false;
    }
    switchScreen("finale");
  }

  function unsealEnvelope() {
    if (state.envelopeOpened) return;
    state.envelopeOpened = true;
    els.envelopeTrigger.disabled = true;
    els.envelopeTrigger.classList.add("is-opening");

    haptic.success();

    const box = els.envelopeTrigger.getBoundingClientRect();
    fireworks.burst(box.left + box.width / 2, box.top + box.height * 0.48, {
      count: 28,
      power: 4.2,
      confettiCount: 20,
    });

    setTimeout(() => {
      els.envelopeView.hidden = true;
      els.letterView.hidden = false;
      fireworks.salute();
    }, 680);
  }

  function replayStory() {
    haptic.medium();
    state.envelopeOpened = false;
    els.envelopeTrigger.classList.remove("is-opening");
    els.envelopeTrigger.disabled = false;
    els.envelopeView.hidden = false;
    els.letterView.hidden = true;

    switchScreen("story");
    requestAnimationFrame(() => renderScene(0));
  }

  /* ==================== LIGHTBOX (ПРОСМОТР СО ЗВУКОМ) ==================== */

  function cleanupLightboxMedia() {
    if (state.lightboxDemoCleanup) {
      state.lightboxDemoCleanup();
      state.lightboxDemoCleanup = null;
    }
    if (state.lightboxVideoEl) {
      try {
        state.lightboxVideoEl.pause();
        state.lightboxVideoEl.removeAttribute("src");
        state.lightboxVideoEl.load();
      } catch (_) {}
      state.lightboxVideoEl = null;
    }
    els.lightboxMediaWrap.innerHTML = "";
  }

  function updateSoundButton(muted) {
    els.lightboxSoundIcon.textContent = muted ? "🔇" : "🔊";
    els.lightboxSoundLabel.textContent = muted ? "Включить звук" : "Звук вкл";
  }

  function openLightbox(globalIndex) {
    if (allCards.length === 0) return;
    const normalized = ((globalIndex % allCards.length) + allCards.length) % allCards.length;
    state.lightboxIndex = normalized;
    const card = allCards[normalized];

    pauseStageVideos();
    cleanupLightboxMedia();

    els.lightboxCounter.textContent = `${normalized + 1} из ${allCards.length}`;
    els.lightboxCaption.textContent = card.caption || "";
    els.lightboxDate.textContent = card.date || "";

    if (card.note) {
      els.lightboxNote.textContent = card.note;
      els.lightboxNote.hidden = false;
    } else {
      els.lightboxNote.hidden = true;
    }

    const isVideo = card.type === "video";
    const isDemoVideo = isVideo && (card.demoVideo || !card.src);

    if (isDemoVideo) {
      state.lightboxDemoCleanup = attachDemoVideoCanvas(
        els.lightboxMediaWrap,
        card.demoTheme || "sparklers",
        true
      );
      els.lightboxSound.hidden = true;
    } else if (isVideo) {
      const video = document.createElement("video");
      video.src = !card.poster && !card.src.includes("#") ? `${card.src}#t=0.001` : card.src;
      if (card.poster) video.poster = card.poster;
      video.loop = true;
      video.controls = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");
      video.preload = "auto";
      // Открытие произошло по прямому тапу — пытаемся включить звук сразу (iOS-safe fallback ниже)
      video.muted = false;

      video.addEventListener("volumechange", () => {
        updateSoundButton(video.muted);
      });

      video.addEventListener("error", () => {
        video.remove();
        createMediaFallback(els.lightboxMediaWrap, card.src);
        els.lightboxSound.hidden = true;
      });

      els.lightboxMediaWrap.appendChild(video);
      state.lightboxVideoEl = video;
      els.lightboxSound.hidden = false;
      updateSoundButton(false);

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Если браузер всё же заблокировал автоплей со звуком — запускаем без звука и показываем кнопку
          video.muted = true;
          updateSoundButton(true);
          video.play().catch(() => {});
        });
      }
    } else {
      const img = document.createElement("img");
      img.src = card.src;
      img.alt = card.caption || "Фотография";
      img.addEventListener("error", () => {
        img.remove();
        createMediaFallback(els.lightboxMediaWrap, card.src);
      });
      els.lightboxMediaWrap.appendChild(img);
      els.lightboxSound.hidden = true;
    }

    els.lightbox.hidden = false;
    updateTelegramBackButton();
  }

  function closeLightbox() {
    if (els.lightbox.hidden) return;
    cleanupLightboxMedia();
    els.lightbox.hidden = true;
    if (state.screen === "story") {
      resumeStageVideos();
    }
    updateTelegramBackButton();
  }

  /* ==================== ГАЛЕРЕЯ ВСЕХ МОМЕНТОВ ==================== */

  function openGallery() {
    haptic.light();
    els.galleryGrid.innerHTML = "";

    allCards.forEach((card) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "gallery-item";

      const media = document.createElement("div");
      media.className = "gallery-item__media";

      const isVideo = card.type === "video";
      if (card.poster || !isVideo) {
        const img = document.createElement("img");
        img.src = isVideo ? card.poster : card.src;
        img.alt = card.caption || "Момент";
        img.loading = "lazy";
        if (card.focus) img.style.objectPosition = card.focus;
        media.appendChild(img);
      } else if (card.src) {
        const video = document.createElement("video");
        video.src = card.src.includes("#") ? card.src : `${card.src}#t=0.001`;
        video.muted = true;
        video.playsInline = true;
        video.setAttribute("playsinline", "");
        video.setAttribute("webkit-playsinline", "");
        if (card.focus) video.style.objectPosition = card.focus;
      video.preload = "metadata";
        media.appendChild(video);
      } else {
        createMediaFallback(media, "Видео");
      }

      if (isVideo) {
        const badge = document.createElement("span");
        badge.className = "media-badge";
        badge.innerHTML = `<span class="media-badge-dot"></span><span>Видео</span>`;
        media.appendChild(badge);
      }

      const cap = document.createElement("p");
      cap.className = "gallery-item__caption";
      cap.textContent = card.caption || "Момент";

      item.appendChild(media);
      item.appendChild(cap);

      item.addEventListener("click", () => {
        haptic.light();
        closeGallery();
        openLightbox(card.globalIndex);
      });

      els.galleryGrid.appendChild(item);
    });

    els.galleryModal.hidden = false;
    updateTelegramBackButton();
  }

  function closeGallery() {
    if (els.galleryModal.hidden) return;
    els.galleryModal.hidden = true;
    updateTelegramBackButton();
  }

  /* ==================== НАВИГАЦИЯ И СОБЫТИЯ ==================== */

  function goNext() {
    haptic.select();
    if (state.sceneIndex < CONFIG.scenes.length - 1) {
      renderScene(state.sceneIndex + 1);
    } else {
      openFinaleScreen();
    }
  }

  function goPrev() {
    if (state.sceneIndex > 0) {
      haptic.select();
      renderScene(state.sceneIndex - 1);
    }
  }

  function handleBackAction() {
    if (!els.lightbox.hidden) {
      closeLightbox();
      return;
    }
    if (!els.galleryModal.hidden) {
      closeGallery();
      return;
    }
    if (state.screen === "finale") {
      haptic.select();
      switchScreen("story");
      requestAnimationFrame(() => renderScene(CONFIG.scenes.length - 1));
      return;
    }
    if (state.screen === "story") {
      if (state.sceneIndex > 0) {
        goPrev();
      } else {
        haptic.select();
        switchScreen("intro");
      }
    }
  }

  function bindEvents() {
    // Старт истории (первый тап разблокирует воспроизведение медиа на iPhone и гарантирует fullscreen)
    els.btnStart.addEventListener("click", () => {
      ensureFullscreen();
      syncViewportHeight();
      haptic.success();
      const box = els.btnStart.getBoundingClientRect();
      fireworks.microSparkle(box.left + box.width / 2, box.top + box.height / 2);
      switchScreen("story");
      requestAnimationFrame(() => renderScene(0));
    });

    els.btnPrev.addEventListener("click", goPrev);
    els.btnNext.addEventListener("click", goNext);

    // Финал
    els.envelopeTrigger.addEventListener("click", unsealEnvelope);
    els.btnCelebrate.addEventListener("click", (e) => {
      e.stopPropagation();
      haptic.medium();
      fireworks.salute();
    });
    els.btnGallery.addEventListener("click", (e) => {
      e.stopPropagation();
      openGallery();
    });
    els.btnReplay.addEventListener("click", (e) => {
      e.stopPropagation();
      replayStory();
    });

    // Интерактивный салют по тапу на пустой фон в открытом финале
    els.screenFinale.addEventListener("click", (e) => {
      if (!state.envelopeOpened) return;
      if (e.target.closest("button") || e.target.closest(".letter-card")) return;
      haptic.light();
      fireworks.burst(e.clientX, e.clientY, { count: 32, power: 4.8, confettiCount: 14 });
    });

    // Lightbox
    els.lightboxClose.addEventListener("click", closeLightbox);
    els.lightbox.addEventListener("click", (e) => {
      if (e.target === els.lightbox) closeLightbox();
    });
    els.lightboxPrev.addEventListener("click", () => {
      haptic.select();
      openLightbox(state.lightboxIndex - 1);
    });
    els.lightboxNext.addEventListener("click", () => {
      haptic.select();
      openLightbox(state.lightboxIndex + 1);
    });
    els.lightboxSound.addEventListener("click", () => {
      const video = state.lightboxVideoEl;
      if (!video) return;
      haptic.light();
      video.muted = !video.muted;
      updateSoundButton(video.muted);
      if (video.paused) video.play().catch(() => {});
    });

    // Галерея
    els.galleryClose.addEventListener("click", closeGallery);
    els.galleryModal.addEventListener("click", (e) => {
      if (e.target === els.galleryModal) closeGallery();
    });

    // Горизонтальные свайпы между сценами истории
    let touchStartX = 0;
    let touchStartY = 0;

    els.screenStory.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    els.screenStory.addEventListener(
      "touchend",
      (e) => {
        if (!els.lightbox.hidden || !els.galleryModal.hidden) return;
        if (e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          if (dx < 0) goNext();
          else goPrev();
        }
      },
      { passive: true }
    );

    // Клавиатура (удобно при просмотре на компьютере)
    window.addEventListener("keydown", (e) => {
      if (!els.lightbox.hidden) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowRight") openLightbox(state.lightboxIndex + 1);
        else if (e.key === "ArrowLeft") openLightbox(state.lightboxIndex - 1);
        return;
      }
      if (!els.galleryModal.hidden) {
        if (e.key === "Escape") closeGallery();
        return;
      }
      if (state.screen === "story") {
        if (e.key === "ArrowRight") goNext();
        else if (e.key === "ArrowLeft") goPrev();
      }
    });

    // Пересчёт раскладки полароидов при повороте телефона
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      if (state.screen !== "story") return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const cards = els.polaroidStage.querySelectorAll(".polaroid-card");
        const rect = els.polaroidStage.getBoundingClientRect();
        const layouts = getPolaroidLayout(cards.length, rect.width, rect.height);
        cards.forEach((el, i) => {
          const l = layouts[i];
          if (!l) return;
          el.style.setProperty("--x", l.x);
          el.style.setProperty("--y", l.y);
          el.style.setProperty("--card-w", `${l.w}px`);
        });
      }, 150);
    });
  }

  /* ==================== ИНИЦИАЛИЗАЦИЯ ==================== */

  initTelegram();
  hydrateStaticContent();
  initSnowAndStars();
  bindEvents();
  updateTelegramBackButton();
})();
