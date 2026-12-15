/* =========================================
   SIVIU - SMART TV MODE
========================================= */

(() => {
  "use strict";

  const ua = navigator.userAgent;

  const isTV =
    /SmartTV|SMART-TV|Tizen|Web0S|webOS|HbbTV|NetCast|BRAVIA|AFT[A-Z0-9]*|Fire TV|Roku|AppleTV|GoogleTV|Android TV|Viera|VIDAA|Hisense/i.test(
      ua,
    );

  const forceTV = sessionStorage.getItem("SIVIU-tv-test") === "true";
  const isTVActive = isTV || forceTV;

  if (!isTVActive) {
    console.log("SIVIU: gewone apparaatmodus");
    return;
  }

  document.body.classList.add("tv-mode");

  // 1. TV-FULLSCREEN CSS INJECTEREN (werkt op elke TV zonder browser-blokkade)
  const tvStyle = document.createElement("style");
  tvStyle.textContent = `
    body.tv-mode .video-player.tv-is-fullscreen {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      max-width: none !important;
      max-height: none !important;
      border-radius: 0 !important;
      border: 0 !important;
      z-index: 99990 !important;
      background: #000 !important;
    }
    body.tv-mode .video-player.tv-is-fullscreen .video-frame {
      width: 100% !important;
      height: 100% !important;
      object-fit: contain !important;
    }
    /* Zorg dat de bedieningsbalk op TV zichtbaar blijft tijdens navigeren */
    body.tv-mode .video-player .video-controls {
      opacity: 1 !important;
      pointer-events: auto !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(tvStyle);

  console.log(
    forceTV
      ? "📺 SIVIU: TV-TESTMODUS actief!"
      : "📺 SIVIU: TV-modus actief!",
  );

  const SELECTOR = [
    "button:not(:disabled)",
    "a[href]",
    "input:not(:disabled)",
    "select:not(:disabled)",
    "summary",
    '[tabindex="0"]',
    ".tv-focusable",
  ].join(",");

  function prepareCards() {
    document
      .querySelectorAll(
        ".video-card.uploaded-video-card.film-card, .video-card.series-card",
      )
      .forEach((card) => {
        card.setAttribute("tabindex", "0");
        card.classList.add("tv-focusable");
      });
  }

  function getElements() {
    // 2. Als de speler in TV-fullscreen staat, zoek ALLEEN knoppen binnen de speler
    const fsPlayer = document.querySelector(".video-player.tv-is-fullscreen");
    const root = fsPlayer || document;

    return [...root.querySelectorAll(SELECTOR)].filter((el) => {
      return (
        el.getClientRects().length > 0 &&
        !el.disabled &&
        !el.closest("[hidden]") &&
        el.getAttribute("aria-hidden") !== "true" &&
        getComputedStyle(el).visibility !== "hidden"
      );
    });
  }

  function moveFocus(direction) {
    const elements = getElements();
    const current = document.activeElement;

    if (!elements.length) return;

    if (!elements.includes(current)) {
      elements[0].focus();
      elements[0].scrollIntoView({
        behavior: "auto",
        block: "nearest",
      });
      return;
    }

    // 3. FIX VOOR SPELERBALK: Blijf bij links/rechts binnen dezelfde .video-controls balk!
    if (
      (direction === "left" || direction === "right") &&
      current.closest(".video-controls")
    ) {
      const controlsButtons = [
        ...current
          .closest(".video-controls")
          .querySelectorAll("button:not(:disabled)"),
      ];
      const idx = controlsButtons.indexOf(current);
      if (idx !== -1) {
        const nextIdx = direction === "right" ? idx + 1 : idx - 1;
        if (controlsButtons[nextIdx]) {
          controlsButtons[nextIdx].focus();
          console.log("SIVIU TV-focus (balk):", controlsButtons[nextIdx]);
          return;
        }
      }
    }

    const a = current.getBoundingClientRect();
    const cx = a.left + a.width / 2;
    const cy = a.top + a.height / 2;

    let best = null;
    let bestScore = Infinity;

    elements.forEach((el) => {
      if (el === current) return;

      const b = el.getBoundingClientRect();
      const dx = b.left + b.width / 2 - cx;
      const dy = b.top + b.height / 2 - cy;

      let valid = false;

      if (direction === "up") valid = dy < -5;
      if (direction === "down") valid = dy > 5;
      if (direction === "left") valid = dx < -5;
      if (direction === "right") valid = dx > 5;

      if (!valid) return;

      const vertical = direction === "up" || direction === "down";
      const main = Math.abs(vertical ? dy : dx);
      const cross = Math.abs(vertical ? dx : dy);
      const score = main + cross * 2;

      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    });

    if (best) {
      best.focus();
      best.scrollIntoView({
        behavior: "auto",
        block: "nearest",
        inline: "nearest",
      });

      console.log("SIVIU TV-focus:", best);
    }
  }

  // 4. VANG KLIK OP DE BESTAANDE FULLSCREEN-KNOP AF IN TV-MODUS
  document.addEventListener(
    "click",
    (event) => {
      const fsBtn = event.target.closest(".video-fullscreen-button");
      if (!fsBtn) return;

      const player = fsBtn.closest(".video-player");
      if (!player) return;

      // Voorkom dat app.js de browser-API aanroept (die op TV vaak faalt)
      event.preventDefault();
      event.stopImmediatePropagation();

      const isFs = player.classList.toggle("tv-is-fullscreen");
      fsBtn.setAttribute(
        "aria-label",
        isFs ? "Volledig scherm verlaten" : "Volledig scherm",
      );
      fsBtn.focus();
    },
    true,
  );

  document.addEventListener(
    "keydown",
    (event) => {
      const directions = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
      };

      // PIJLTOETSEN
      if (directions[event.key]) {
        const target = event.target;

        // Talenkeuze
        if (target.closest("summary")) {
          event.preventDefault();
          moveFocus(directions[event.key]);
          return;
        }

        // Zoekbalk
        if (target.matches('input[type="text"], input[type="search"]')) {
          const start = target.selectionStart;
          const end = target.selectionEnd;
          const length = target.value.length;

          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            moveFocus(directions[event.key]);
            return;
          }

          if (event.key === "ArrowLeft" && start === 0 && end === 0) {
            event.preventDefault();
            moveFocus("left");
            return;
          }

          if (
            event.key === "ArrowRight" &&
            start === length &&
            end === length
          ) {
            event.preventDefault();
            moveFocus("right");
            return;
          }

          return;
        }

        // VOORTGANGSBALK
        if (target.matches(".video-progress")) {
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            moveFocus(directions[event.key]);
          }
          return;
        }

        // TAALKEUZE
        if (target.matches("#language-select")) {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            moveFocus(directions[event.key]);
          }
          return;
        }

        // Andere invoervelden
        if (target.matches("textarea, select, input")) {
          return;
        }

        event.preventDefault();
        moveFocus(directions[event.key]);
        return;
      }

      // ENTER
      if (event.key === "Enter") {
        const active = document.activeElement;

        if (active.matches("input, textarea, select")) {
          return;
        }

        if (active && active.matches(SELECTOR)) {
          event.preventDefault();
          active.click();
        }

        return;
      }

      // TERUG
      if (
        event.key === "Escape" ||
        event.key === "BrowserBack" ||
        event.key === "GoBack" ||
        event.key === "Backspace"
      ) {
        if (event.target.matches("input, textarea")) {
          return;
        }

        event.preventDefault();

        // 5. Eerst TV-fullscreen sluiten als die actief is
        const fsPlayer = document.querySelector(
          ".video-player.tv-is-fullscreen",
        );
        if (fsPlayer) {
          fsPlayer.classList.remove("tv-is-fullscreen");
          const fsBtn = fsPlayer.querySelector(".video-fullscreen-button");
          if (fsBtn) fsBtn.focus();
          return;
        }

        history.back();
      }
    },
    true,
  );

  prepareCards();

  const observer = new MutationObserver(() => {
    prepareCards();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  console.log("📺 SIVIU: TV Remote Support geladen!");
})();
