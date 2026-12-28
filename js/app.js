/**
 * A Garden of Feelings — Main Application Controller
 * Dedicated to Nur Afruja, from Mehedi Hasan.
 *
 * Strictly button-only navigation (Back & Next arrows, NO swipe/drag gestures).
 * Language switching preserves current scene and uninterrupted music playback.
 */

import { CONTENT, formatNumber } from "./content.js";
import { GardenAudioEngine } from "./audio.js";
import { GardenEffectsEngine } from "./effects.js";

const SCENE_ORDER = [
  "opening",
  "ch1",
  "ch2",
  "ch3",
  "ch4",
  "ch5",
  "ch6",
  "ch7",
];

const CHAPTER_IDS = ["ch1", "ch2", "ch3", "ch4", "ch5", "ch6", "ch7"];

class GardenController {
  constructor() {
    this.lang = "en";
    this.scene = "opening";
    this.isTransitioning = false;

    this.stageEl = document.getElementById("garden-stage");
    this.mountEl = document.getElementById("scene-mount");
    this.bloomVeil = document.getElementById("bloom-veil");
    this.brandText = document.getElementById("brand-text");

    this.langEnBtn = document.getElementById("lang-en");
    this.langBnBtn = document.getElementById("lang-bn");

    this.btnPrev = document.getElementById("btn-prev");
    this.btnNext = document.getElementById("btn-next");
    this.indicatorLabel = document.getElementById("indicator-label");
    this.indicatorDots = document.getElementById("indicator-dots");

    this.playBtn = document.getElementById("music-play-btn");
    this.muteBtn = document.getElementById("music-mute-btn");
    this.volToggleBtn = document.getElementById("music-vol-toggle");
    this.volPopover = document.getElementById("volume-popover");
    this.volSlider = document.getElementById("volume-slider");
    this.volLabel = document.getElementById("volume-label");
    this.volValue = document.getElementById("volume-value");

    this.bgPlates = Array.from(document.querySelectorAll(".bg-plate"));

    this.audio = new GardenAudioEngine(
      document.getElementById("bg-audio"),
      (state) => this.syncAudioUI(state)
    );

    this.effects = new GardenEffectsEngine(
      this.stageEl,
      document.getElementById("ambient-canvas"),
      document.getElementById("touch-canvas")
    );

    this.buildDots();
    this.bindEvents();
    this.renderScene("opening", null, false);
    this.syncLanguageUI();
    this.syncAudioUI({
      hasStarted: false,
      isPlaying: false,
      isMuted: false,
      volume: 0.65,
    });
  }

  buildDots() {
    this.indicatorDots.innerHTML = CHAPTER_IDS.map(
      (id) => `<span class="indicator-dot" data-dot="${id}"></span>`
    ).join("");
  }

  bindEvents() {
    this.langEnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.setLanguage("en");
    });

    this.langBnBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.setLanguage("bn");
    });

    this.btnPrev.addEventListener("click", (e) => {
      e.stopPropagation();
      this.goRelative(-1);
    });

    this.btnNext.addEventListener("click", (e) => {
      e.stopPropagation();
      this.goRelative(1);
    });

    this.playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.audio.togglePlay();
    });

    this.muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.audio.toggleMute();
    });

    this.volToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = this.volPopover.hidden;
      this.volPopover.hidden = !willOpen;
      this.volToggleBtn.setAttribute("aria-expanded", String(willOpen));
      this.audio.playTap();
    });

    this.volSlider.addEventListener("input", (e) => {
      e.stopPropagation();
      const pct = Number(e.target.value);
      this.audio.setVolume(pct / 100);
      this.volValue.textContent = `${formatNumber(pct, this.lang)}%`;
    });

    // Close volume popover when tapping outside it
    document.addEventListener("pointerdown", (e) => {
      if (
        !this.volPopover.hidden &&
        !this.volPopover.contains(e.target) &&
        !this.volToggleBtn.contains(e.target)
      ) {
        this.volPopover.hidden = true;
        this.volToggleBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Keyboard accessibility for desktop preview
    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") this.goRelative(1);
      else if (e.key === "ArrowLeft") this.goRelative(-1);
    });
  }

  setLanguage(lang) {
    if (this.lang === lang) return;
    this.lang = lang;
    this.audio.playTap();
    this.syncLanguageUI();
    // Re-render current scene cleanly in place without resetting chapter or music
    this.renderScene(this.scene, null, false);
  }

  syncLanguageUI() {
    const t = CONTENT[this.lang];
    document.documentElement.lang = this.lang;
    document.body.classList.toggle("lang-en", this.lang === "en");
    document.body.classList.toggle("lang-bn", this.lang === "bn");

    this.langEnBtn.classList.toggle("is-active", this.lang === "en");
    this.langEnBtn.setAttribute("aria-pressed", String(this.lang === "en"));
    this.langBnBtn.classList.toggle("is-active", this.lang === "bn");
    this.langBnBtn.setAttribute("aria-pressed", String(this.lang === "bn"));

    this.brandText.textContent = t.brand;
    this.btnPrev.setAttribute("aria-label", t.ui.previousAria);
    this.btnNext.setAttribute("aria-label", t.ui.nextAria);
    this.volToggleBtn.setAttribute("aria-label", t.ui.volumeAria);
    this.volLabel.textContent = t.ui.volumeLabel;
    this.volValue.textContent = `${formatNumber(Math.round(this.audio.volume * 100), this.lang)}%`;

    this.syncChapterNav();
    this.syncAudioUI({
      hasStarted: this.audio.hasStarted,
      isPlaying: this.audio.isPlaying,
      isMuted: this.audio.isMuted,
      volume: this.audio.volume,
    });
  }

  syncAudioUI(state) {
    const ui = CONTENT[this.lang].ui;
    this.playBtn.classList.toggle("is-playing", state.isPlaying);
    this.playBtn.classList.toggle("is-muted", state.isMuted);
    this.playBtn.setAttribute("aria-label", state.isPlaying ? ui.pauseAria : ui.playAria);
    this.playBtn.setAttribute("title", state.isPlaying ? ui.pauseAria : ui.playAria);

    this.muteBtn.classList.toggle("is-muted", state.isMuted);
    this.muteBtn.setAttribute("aria-label", state.isMuted ? ui.unmuteAria : ui.muteAria);
    this.muteBtn.setAttribute("title", state.isMuted ? ui.unmuteAria : ui.muteAria);

    const pct = Math.round(state.volume * 100);
    if (Number(this.volSlider.value) !== pct) {
      this.volSlider.value = String(pct);
    }
    this.volValue.textContent = `${formatNumber(pct, this.lang)}%`;
  }

  setActivePlate(plateName) {
    this.bgPlates.forEach((el) => {
      el.classList.toggle("is-active", el.getAttribute("data-plate") === plateName);
    });
  }

  syncChapterNav() {
    const idx = CHAPTER_IDS.indexOf(this.scene);
    if (idx === -1) return;

    const currentStr = formatNumber(idx + 1, this.lang);
    const totalStr = formatNumber(CHAPTER_IDS.length, this.lang);
    this.indicatorLabel.textContent = `${currentStr} / ${totalStr}`;

    this.btnPrev.disabled = false; // From ch1 returns gracefully to opening
    this.btnNext.disabled = idx === CHAPTER_IDS.length - 1;

    const dots = this.indicatorDots.querySelectorAll(".indicator-dot");
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === idx);
      dot.classList.toggle("is-past", i < idx);
    });
  }

  goToScene(targetScene, direction = "forward", playSfx = true) {
    if (this.isTransitioning || targetScene === this.scene) return;
    this.isTransitioning = true;

    if (playSfx) {
      this.audio.playTransition();
    }

    const exitClass = direction === "forward" ? "anim-exit-forward" : "anim-exit-backward";
    this.mountEl.classList.remove("anim-enter-forward", "anim-enter-backward", "anim-exit-forward", "anim-exit-backward");
    this.mountEl.classList.add(exitClass);

    setTimeout(() => {
      this.mountEl.classList.remove(exitClass);
      this.renderScene(targetScene, direction, true);
      this.isTransitioning = false;
    }, 260);
  }

  goRelative(step) {
    if (this.scene === "yes" || this.scene === "time") return;
    const currentIdx = SCENE_ORDER.indexOf(this.scene);
    if (currentIdx === -1) return;
    const nextIdx = currentIdx + step;
    if (nextIdx < 0 || nextIdx >= SCENE_ORDER.length) return;
    const target = SCENE_ORDER[nextIdx];
    this.goToScene(target, step > 0 ? "forward" : "backward", true);
  }

  handleEnterGarden() {
    // First user gesture unlocks and starts local background music
    this.audio.startOnFirstGesture();
    this.audio.playBloom();

    // Bloom illumination veil + canvas burst
    this.bloomVeil.classList.remove("is-blooming");
    void this.bloomVeil.offsetWidth;
    this.bloomVeil.classList.add("is-blooming");
    this.effects.triggerEntryBloom();

    setTimeout(() => {
      this.goToScene("ch1", "forward", false);
    }, 360);
  }

  handleProposalYes() {
    this.audio.startOnFirstGesture();
    this.audio.playCelebration();
    this.goToScene("yes", "forward", false);
  }

  handleProposalTime() {
    this.audio.startOnFirstGesture();
    this.audio.playGentlePeace();
    this.goToScene("time", "forward", false);
  }

  /* Android Hardware Back Button hook */
  handleBack() {
    if (!this.volPopover.hidden) {
      this.volPopover.hidden = true;
      this.volToggleBtn.setAttribute("aria-expanded", "false");
      return true;
    }
    if (this.scene === "yes" || this.scene === "time") {
      this.goToScene("ch7", "backward", true);
      return true;
    }
    const idx = SCENE_ORDER.indexOf(this.scene);
    if (idx > 0) {
      this.goToScene(SCENE_ORDER[idx - 1], "backward", true);
      return true;
    }
    return false;
  }

  renderScene(sceneId, direction = null, animateEnter = false) {
    this.scene = sceneId;
    const t = CONTENT[this.lang];

    // Update body class for scene-specific lighting & HUD visibility
    document.body.className = document.body.className
      .split(/\s+/)
      .filter((c) => !c.startsWith("scene-"))
      .concat(`scene-${sceneId}`)
      .join(" ");

    let html = "";
    let plate = "garden";

    if (sceneId === "opening") {
      plate = "garden";
      html = `
        <div class="opening-layout">
          <div class="opening-hero">
            <div class="eyebrow-ornament reveal reveal-d1">
              <span class="ornament-line"></span>
              <span>${t.opening.eyebrow}</span>
              <span class="ornament-line"></span>
            </div>
            <h1 class="opening-name reveal reveal-d2" data-touch-zone="heart">${t.opening.name}</h1>
            <p class="opening-subtitle reveal reveal-d3">${t.opening.subtitle}</p>
            <p class="opening-tag reveal reveal-d4">${t.opening.prepared}</p>
          </div>
          <div class="opening-footer reveal reveal-d5">
            <button type="button" class="btn-primary" id="btn-enter-garden" data-touch-zone="rose">
              <span class="btn-sparkle" aria-hidden="true">✦</span>
              <span>${t.opening.enterButton}</span>
              <span class="btn-sparkle" aria-hidden="true">✦</span>
            </button>
            <span class="touch-hint">${t.ui.touchHint}</span>
          </div>
        </div>
      `;
    } else if (sceneId === "ch7") {
      plate = "proposal";
      html = `
        <div class="proposal-layout">
          <div class="proposal-heart-window" data-touch-zone="heart"></div>
          <div class="glass-panel proposal-panel">
            <div class="chapter-kicker reveal reveal-d1">${t.proposal.kicker}</div>
            <h2 class="proposal-name reveal reveal-d1" data-touch-zone="heart">${t.proposal.name}</h2>
            <h1 class="proposal-question reveal reveal-d2">${t.proposal.question}</h1>
            <div class="title-divider reveal reveal-d2"></div>
            <p class="proposal-body reveal reveal-d3">${t.proposal.body}</p>
            <div class="proposal-actions reveal reveal-d4">
              <button type="button" class="btn-yes" id="btn-proposal-yes" data-touch-zone="rose">${t.proposal.yesButton}</button>
              <button type="button" class="btn-time" id="btn-proposal-time" data-touch-zone="gardenia">${t.proposal.timeButton}</button>
            </div>
          </div>
        </div>
      `;
    } else if (sceneId === "yes") {
      plate = "proposal";
      html = `
        <div class="response-layout">
          <div class="proposal-heart-window" data-touch-zone="heart"></div>
          <div class="glass-panel response-panel theme-rose">
            <div class="response-glow-ring reveal reveal-d1" data-touch-zone="heart" aria-hidden="true">♥</div>
            <h1 class="response-heading reveal reveal-d2">${t.yesResponse.heading}</h1>
            <div class="title-divider reveal reveal-d2"></div>
            <div class="poem-block rose-accent reveal reveal-d3">
              <p class="poem-lines">${t.yesResponse.poem}</p>
            </div>
            <button type="button" class="btn-ghost reveal reveal-d4" id="btn-revisit-garden">
              ${t.ui.revisitGarden}
            </button>
          </div>
        </div>
      `;
    } else if (sceneId === "time") {
      plate = "peace";
      html = `
        <div class="response-layout is-peaceful">
          <div class="glass-panel response-panel theme-gardenia">
            <div class="response-glow-ring peace reveal reveal-d1" data-touch-zone="gardenia" aria-hidden="true">❀</div>
            <h1 class="response-heading reveal reveal-d2">${t.timeResponse.heading}</h1>
            <div class="title-divider reveal reveal-d2"></div>
            <p class="chapter-prose reveal reveal-d3">${t.timeResponse.message}</p>
            <p class="poem-lines reveal reveal-d4" style="margin-top:12px; color:#9ABCE0;">${t.timeResponse.subnote}</p>
            <button type="button" class="btn-ghost reveal reveal-d5" id="btn-back-proposal">
              ${t.ui.returnToProposal}
            </button>
          </div>
        </div>
      `;
    } else {
      const ch = t.chapters.find((c) => c.id === sceneId);
      if (ch) {
        plate = ch.plate;
        const alignClass =
          ch.layout === "bottom"
            ? "align-bottom"
            : ch.layout === "sky"
            ? "align-sky"
            : "";
        const themeClass = ch.theme !== "default" ? `theme-${ch.theme}` : "";
        const poemAccent =
          ch.theme === "rose"
            ? "rose-accent"
            : ch.theme === "gardenia"
            ? "gardenia-accent"
            : ch.theme === "sky"
            ? "sky-accent"
            : "";

        let topArea = "";
        if (ch.badge === "rose") {
          topArea = `
            <div class="floral-touch-window" data-touch-zone="rose">
              <div class="floral-badge reveal reveal-d1" data-touch-zone="rose">
                <span class="floral-badge-dot rose" aria-hidden="true"></span>
                <span>${t.ui.roseHint}</span>
              </div>
            </div>
          `;
        } else if (ch.badge === "gardenia") {
          topArea = `
            <div class="floral-touch-window" data-touch-zone="gardenia">
              <div class="floral-badge reveal reveal-d1" data-touch-zone="gardenia">
                <span class="floral-badge-dot gardenia" aria-hidden="true"></span>
                <span>${t.ui.gardeniaHint}</span>
              </div>
            </div>
          `;
        } else if (ch.layout === "sky") {
          topArea = `
            <div class="sky-celestial" data-touch-zone="navy">
              <div class="crescent-emblem reveal reveal-d1" aria-hidden="true"></div>
              <div class="color-swatch-label reveal reveal-d2">${t.ui.skyHint}</div>
            </div>
          `;
        }

        const salutationHtml = ch.salutation
          ? `<p class="chapter-salutation reveal reveal-d2">${ch.salutation}</p>`
          : "";
        const parasHtml = ch.paragraphs
          .map((p, i) => `<p class="chapter-prose reveal reveal-d${Math.min(4, i + 2)}">${p}</p>`)
          .join("");
        const poemHtml = ch.poem
          ? `<div class="poem-block ${poemAccent} reveal reveal-d4"><p class="poem-lines">${ch.poem}</p></div>`
          : "";
        const sigHtml = ch.signature
          ? `<div class="letter-signature reveal reveal-d5">${ch.signature}</div>`
          : "";

        html = `
          <div class="chapter-layout ${alignClass}">
            ${topArea}
            <div class="glass-panel ${themeClass}">
              <div class="chapter-kicker reveal reveal-d1">${ch.kicker}</div>
              <h1 class="chapter-title reveal reveal-d1">${ch.title}</h1>
              <div class="title-divider reveal reveal-d2"></div>
              ${salutationHtml}
              ${parasHtml}
              ${poemHtml}
              ${sigHtml}
            </div>
          </div>
        `;
      }
    }

    this.mountEl.innerHTML = html;
    this.setActivePlate(plate);
    this.effects.setSceneMode(sceneId);
    this.syncChapterNav();

    // Wire newly rendered scene CTAs
    const enterBtn = document.getElementById("btn-enter-garden");
    if (enterBtn) {
      enterBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.handleEnterGarden();
      });
    }

    const yesBtn = document.getElementById("btn-proposal-yes");
    if (yesBtn) {
      yesBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.handleProposalYes();
      });
    }

    const timeBtn = document.getElementById("btn-proposal-time");
    if (timeBtn) {
      timeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.handleProposalTime();
      });
    }

    const revisitBtn = document.getElementById("btn-revisit-garden");
    if (revisitBtn) {
      revisitBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.goToScene("opening", "backward", true);
      });
    }

    const backProposalBtn = document.getElementById("btn-back-proposal");
    if (backProposalBtn) {
      backProposalBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.goToScene("ch7", "backward", true);
      });
    }

    if (animateEnter && direction) {
      const enterClass = direction === "forward" ? "anim-enter-forward" : "anim-enter-backward";
      this.mountEl.classList.remove("anim-enter-forward", "anim-enter-backward");
      void this.mountEl.offsetWidth;
      this.mountEl.classList.add(enterClass);
    }
  }
}

const app = new GardenController();

// Expose clean host bridge for native Android WebView
window.GardenApp = {
  handleBack: () => app.handleBack(),
  onHostPause: () => app.audio.onHostPause(),
  onHostResume: () => app.audio.onHostResume(),
  setInsets: (topPx, rightPx, bottomPx, leftPx) => {
    const root = document.documentElement.style;
    root.setProperty("--safe-top", `${Math.max(0, Number(topPx) || 0)}px`);
    root.setProperty("--safe-right", `${Math.max(0, Number(rightPx) || 0)}px`);
    root.setProperty("--safe-bottom", `${Math.max(0, Number(bottomPx) || 0)}px`);
    root.setProperty("--safe-left", `${Math.max(0, Number(leftPx) || 0)}px`);
  },
};
