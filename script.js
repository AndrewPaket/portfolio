(() => {
  "use strict";

  const config = { resume: "" };
  const localeKey = "portfolio-language";
  const language = document.querySelector("#language");
  const textNodes = [...document.querySelectorAll("[data-i18n]")].map((element) => ({
    element,
    key: element.dataset.i18n,
    english: element.textContent,
  }));
  let locale = "en";

  function translate(key, values = {}) {
    const message = translations[locale][key] ?? translations.en[key];
    return message.replace(/\{(\w+)\}/g, (_, name) => values[name]);
  }

  function applyLocale(next) {
    locale = Object.hasOwn(translations, next) ? next : "en";
    document.documentElement.lang = locale;
    language.value = locale;
    document.title = translate("pageTitle");
    document.querySelector('meta[name="description"]').content = translate("meta");
    textNodes.forEach(({ element, key, english }) => {
      element.textContent = translations[locale][key] ?? english;
    });
    document.querySelectorAll("[data-i18n-label]").forEach((element) => {
      element.setAttribute("aria-label", translate(element.dataset.i18nLabel));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
      element.alt = translate(element.dataset.i18nAlt);
    });
    document.dispatchEvent(new Event("portfolio-languagechange"));
  }

  function setupLanguage() {
    let savedLocale;
    try {
      savedLocale = localStorage.getItem(localeKey);
    } catch {
      // Language switching also works when storage is unavailable.
    }
    applyLocale(savedLocale);
    language.hidden = false;
    language.addEventListener("change", () => {
      applyLocale(language.value);
      try {
        localStorage.setItem(localeKey, locale);
      } catch {
        // The current language remains active for this visit.
      }
    });
  }

  function setupMenu() {
    const button = document.querySelector(".menu-toggle");
    const nav = document.querySelector("#navigation");
    const mobile = matchMedia("(max-width: 54rem)");

    function sync() {
      button.hidden = !mobile.matches;
      nav.hidden = mobile.matches && button.getAttribute("aria-expanded") === "false";
    }

    function setExpanded(expanded) {
      button.setAttribute("aria-expanded", String(expanded));
      sync();
    }

    document.documentElement.classList.add("menu-ready");
    sync();
    mobile.addEventListener("change", () => setExpanded(false));
    button.addEventListener("click", () => setExpanded(nav.hidden));
    nav.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link || !mobile.matches) return;
      const section = document.querySelector(link.hash);
      section.setAttribute("tabindex", "-1");
      section.focus({ preventScroll: true });
      setExpanded(false);
    });
    document.querySelector(".site-header").addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !mobile.matches || nav.hidden) return;
      setExpanded(false);
      button.focus();
    });
  }


  function setupFilters() {
    const filters = document.querySelector(".filters");
    const cards = [...document.querySelectorAll("[data-category]")];
    const status = document.querySelector("#project-status");
    const buttons = [...filters.querySelectorAll("button")];

    function announce() {
      status.textContent = translate("count", { count: cards.filter((card) => !card.hidden).length });
    }

    filters.hidden = false;
    filters.addEventListener("click", (event) => {
      const selected = event.target.closest("[data-filter]");
      if (!selected) return;
      buttons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button === selected));
      });
      cards.forEach((card) => {
        card.hidden = selected.dataset.filter !== "all" && card.dataset.category !== selected.dataset.filter;
      });
      announce();
    });
    document.addEventListener("portfolio-languagechange", () => {
      if (status.textContent) announce();
    });
  }

  function formatTime(seconds) {
    const whole = Math.floor(seconds);
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
  }

  function setupPlayer() {
    const audio = document.querySelector("#track");
    const player = document.querySelector("#player");
    const play = document.querySelector("#play");
    const seek = document.querySelector("#seek");
    const volume = document.querySelector("#volume");
    const elapsed = document.querySelector("#elapsed");
    const duration = document.querySelector("#duration");
    const status = document.querySelector("#audio-status");
    let failed = Boolean(audio.error);

    function renderPlayback() {
      play.textContent = translate(audio.paused || audio.ended ? "play" : "pause");
      status.textContent = failed ? translate("audioError") : "";
    }

    function renderTime() {
      const hasDuration = Number.isFinite(audio.duration) && audio.duration > 0;
      seek.disabled = !hasDuration;
      seek.max = hasDuration ? audio.duration : 1;
      seek.value = hasDuration ? audio.currentTime : 0;
      elapsed.textContent = formatTime(audio.currentTime);
      duration.textContent = hasDuration ? formatTime(audio.duration) : "--:--";
      seek.setAttribute("aria-valuetext", hasDuration
        ? translate("position", { elapsed: elapsed.textContent, duration: duration.textContent })
        : elapsed.textContent);
    }

    play.addEventListener("click", async () => {
      if (!audio.paused) {
        audio.pause();
        return;
      }
      failed = false;
      renderPlayback();
      try {
        await audio.play();
      } catch (error) {
        if (error.name !== "AbortError") failed = true;
        renderPlayback();
      }
    });
    seek.addEventListener("input", () => { audio.currentTime = Number(seek.value); });
    volume.addEventListener("input", () => {
      audio.volume = Number(volume.value);
      audio.muted = false;
    });
    audio.addEventListener("volumechange", () => { volume.value = audio.muted ? 0 : audio.volume; });
    ["loadedmetadata", "durationchange", "timeupdate", "emptied"].forEach((event) => {
      audio.addEventListener(event, renderTime);
    });
    ["play", "pause", "ended"].forEach((event) => audio.addEventListener(event, renderPlayback));
    audio.addEventListener("error", () => {
      failed = true;
      renderPlayback();
    });
    document.addEventListener("portfolio-languagechange", () => {
      renderPlayback();
      renderTime();
    });

    audio.preload = "metadata";
    audio.controls = false;
    audio.hidden = true;
    player.hidden = false;
    renderTime();
    renderPlayback();
  }

  function setupContact() {
    const email = document.querySelector("#email").getAttribute("href").slice("mailto:".length);
    const button = document.querySelector("#copy-email");
    const status = document.querySelector("#contact-status");
    let result = "";

    function announce() {
      status.textContent = result ? translate(result, { email }) : "";
    }

    button.hidden = false;
    document.addEventListener("portfolio-languagechange", announce);
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        result = "copied";
      } catch {
        result = "copyError";
      }
      announce();
    });
  }

  function setupResume() {
    if (!config.resume) return;
    document.querySelector("#resume-link").href = config.resume;
    document.querySelector("#resume").hidden = false;
  }

  function setupReveal() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        target.classList.add("reveal");
        observer.unobserve(target);
      });
    }, { threshold: 0 });
    document.querySelectorAll(".section:not([hidden])").forEach((section) => observer.observe(section));
  }


  setupLanguage();
  setupMenu();
  setupFilters();
  setupPlayer();
  setupContact();
  setupResume();
  setupReveal();
})();
