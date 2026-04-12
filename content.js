
(function () {
  let darkModeEnabled = false;

  function applyPageClasses() {
    const { pathname } = window.location;
    const root = document.documentElement;

    if (!root) {
      return;
    }

    root.classList.toggle(
      'tmu-d2l-viewcontent-page',
      /^\/d2l\/le\/content(?:\/.*)?$/i.test(pathname)
    );
    root.classList.toggle(
      'tmu-d2l-calendar-page',
      /^\/d2l\/le\/calendar(?:\/.*)?$/i.test(pathname)
    );
    root.classList.toggle(
      'tmu-d2l-quizzing-user-page',
      /^\/d2l\/lms\/quizzing\/user(?:\/.*)?$/i.test(pathname)
    );
  }

  /**
   * Enable DarkReader on the page.  DarkReader computes a dynamic dark theme
   * which covers elements that our static stylesheet cannot easily target.
   * Once enabled, we invoke the enrollment card styling to adjust variables
   * inside each card's shadow DOM.  Note: DarkReader may not be available
   * immediately when this script executes, so callers must ensure the
   * library has loaded before calling this function.
   */
  function enableDarkMode() {
    if (darkModeEnabled) {
      return;
    }
    if (typeof DarkReader === 'undefined') {
      return;
    }
    // Provide fetch method so DarkReader can load remote resources safely.
    DarkReader.setFetchMethod(window.fetch);
    // Enable dark mode with moderate contrast adjustments.
    DarkReader.enable({
      brightness: 100,
      contrast: 90,
      sepia: 10
    });
    darkModeEnabled = true;
    // After DarkReader is enabled, style enrollment cards.
    ensureEnrollmentCards();
  }

  function watchRouteChanges() {
    let previousPath = window.location.pathname;

    const syncRouteState = () => {
      const currentPath = window.location.pathname;
      if (currentPath !== previousPath) {
        previousPath = currentPath;
      }
      applyPageClasses();
    };

    const wrapHistoryMethod = (methodName) => {
      const original = history[methodName];
      if (typeof original !== 'function') {
        return;
      }

      history[methodName] = function (...args) {
        const result = original.apply(this, args);
        syncRouteState();
        return result;
      };
    };

    wrapHistoryMethod('pushState');
    wrapHistoryMethod('replaceState');

    window.addEventListener('popstate', syncRouteState);
    window.addEventListener('hashchange', syncRouteState);
  }

  /**
   * Injects a stylesheet into a d2l‑enrollment‑card's shadow root.  Without
   * this, the card remains light because its styles live inside a shadow DOM.
   * We override a few D2L CSS variables with the dark colours defined in our
   * global stylesheet (style.css).
   *
   * @param {HTMLElement} card A <d2l‑enrollment‑card> element
   */
  function applyDarkStylesToCard(card) {
    if (!card || !card.shadowRoot) {
      return;
    }
    // Avoid injecting the style twice.
    if (card.shadowRoot.querySelector('style[data-tmu-dark-mode]')) {
      return;
    }
    const style = document.createElement('style');
    style.setAttribute('data-tmu-dark-mode', 'true');
    style.textContent = `
      :host {
        /* Map D2L variables onto our custom dark variables defined in style.css */
        --d2l-border-color: var(--dark_color) !important;
        --d2l-button-icon-background-color-hover: var(--dark_color) !important;
        --d2l-color-ferrite: var(--primary_text_color) !important;
        --d2l-color-sylvite: var(--less_dark_color) !important;
        --d2l-dropdown-background-color: var(--less_dark_color) !important;
        --d2l-dropdown-border-color: var(--dark_color) !important;
        --d2l-input-backgroud-color: var(--less_dark_color) !important;
        --d2l-menu-border-color: var(--dark_color) !important;
        --d2l-tooltip-background-color: var(--less_dark_color) !important;
        --d2l-tooltip-border-color: var(--dark_color) !important;
        color-scheme: dark;
      }
      d2l-card {
        background: var(--less_dark_color) !important;
        border-color: var(--dark_color) !important;
      }
      d2l-dropdown-content > div,
      d2l-menu-item {
        background-color: var(--less_dark_color) !important;
        border-radius: 10px !important;
      }
      d2l-empty-state-simple {
        border-color: var(--dark_color) !important;
      }
      .d2l-button-filter > ul > li > a.vui-button {
        border-color: var(--dark_color) !important;
      }
      .d2l-label-text:has(.d2l-button-subtle-content):hover,
      .d2l-label-text:has(.d2l-button-subtle-content):focus,
      .d2l-label-text:has(.d2l-button-subtle-content):active {
        background-color: var(--dark_color) !important;
      }
      .d2l-input,
      .d2l-calendar-date,
      .d2l-htmleditor-container {
        background-color: var(--less_dark_color) !important;
      }
      .d2l-collapsible-panel {
        background-color: var(--less_dark_color) !important;
      }
    `;
    card.shadowRoot.appendChild(style);
  }

  /**
   * Finds all existing enrollment cards and applies our dark styling.  Also
   * observes the document for dynamically inserted cards so they receive
   * styling automatically.
   */
  function ensureEnrollmentCards() {
    const styleAll = () => {
      document.querySelectorAll('d2l-enrollment-card').forEach(applyDarkStylesToCard);
    };
    styleAll();
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.tagName && node.tagName.toLowerCase() === 'd2l-enrollment-card') {
            applyDarkStylesToCard(node);
          } else if (node.querySelectorAll) {
            node.querySelectorAll('d2l-enrollment-card').forEach(applyDarkStylesToCard);
          }
        });
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  // Style cards once the DOM is ready.  Our global stylesheet is applied via
  // the manifest so we only need to process Shadow DOM elements here.
  // Wait until DarkReader has loaded before enabling dark mode.  If the
  // library isn't defined yet, poll until it becomes available.  Once
  // DarkReader is ready (or immediately if it is), enable dark mode and
  // style cards.  If DarkReader never loads, fall back to styling cards
  // after DOMContentLoaded.
  function init() {
    applyPageClasses();
    watchRouteChanges();

    if (typeof DarkReader !== 'undefined') {
      enableDarkMode();
    } else {
      // Set up observer to enable fallback if DarkReader never loads
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', ensureEnrollmentCards);
      } else {
        ensureEnrollmentCards();
      }
    }
  }
  if (typeof DarkReader === 'undefined') {
    const intervalId = setInterval(() => {
      if (typeof DarkReader !== 'undefined') {
        clearInterval(intervalId);
        enableDarkMode();
      }
    }, 50);
  }

  init();
})();
