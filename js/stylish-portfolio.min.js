(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = document.querySelector(".site-nav");
  const navLinksContainer = document.getElementById("primary-nav-links");
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const mobileToggle = document.getElementById("mobile-nav-toggle");
  const mobileBackdrop = document.getElementById("mobile-nav-backdrop");
  const scrollProgress = document.getElementById("scroll-progress");
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const footer = document.getElementById("site-footer");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const toastEl = document.getElementById("toast-notice");
  const toastMsgEl = toastEl ? toastEl.querySelector(".toast-msg") : null;
  let toastTimer = null;

  // Dynamic copyright year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Platform-aware keyboard shortcut label
  const kbdEl = document.getElementById("cmd-shortcut-kbd");
  if (kbdEl) {
    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    kbdEl.textContent = isMac ? "⌘K" : "Ctrl K";
  }

  // --------------------------------------------------------------------------
  // Toast Notifications
  // --------------------------------------------------------------------------
  function showToast(message) {
    if (!toastEl || !toastMsgEl) return;
    toastMsgEl.textContent = message;
    toastEl.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  // --------------------------------------------------------------------------
  // Clipboard Helpers
  // --------------------------------------------------------------------------
  function copyText(text, successMessage) {
    const onDone = () => showToast(successMessage);
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onDone).catch(() => fallbackCopy(text, onDone));
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, callback) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      callback();
    } catch {
      showToast("Unable to copy automatically");
    } finally {
      ta.remove();
    }
  }

  window.copyEmailToClipboard = (email = "owaisnaim9@gmail.com") => {
    copyText(email, `Copied email: ${email}`);
  };

  document.addEventListener("click", (e) => {
    const copyBtn = e.target.closest("[data-copy-email]");
    if (copyBtn) {
      const email = copyBtn.getAttribute("data-copy-email") || "owaisnaim9@gmail.com";
      window.copyEmailToClipboard(email);
    }
  });

  // --------------------------------------------------------------------------
  // Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  function closeMobileNav() {
    if (!navLinksContainer) return;
    navLinksContainer.classList.remove("active");
    if (mobileBackdrop) mobileBackdrop.classList.remove("active");
    document.body.classList.remove("nav-open");
    if (mobileToggle) {
      mobileToggle.setAttribute("aria-expanded", "false");
      const icon = mobileToggle.querySelector("i");
      if (icon) {
        icon.classList.remove("fa-times");
        icon.classList.add("fa-bars");
      }
    }
  }

  function openMobileNav() {
    if (!navLinksContainer) return;
    navLinksContainer.classList.add("active");
    if (mobileBackdrop) mobileBackdrop.classList.add("active");
    document.body.classList.add("nav-open");
    if (mobileToggle) {
      mobileToggle.setAttribute("aria-expanded", "true");
      const icon = mobileToggle.querySelector("i");
      if (icon) {
        icon.classList.remove("fa-bars");
        icon.classList.add("fa-times");
      }
    }
  }

  if (mobileToggle) {
    mobileToggle.addEventListener("click", (e) => {
      e.preventDefault();
      if (navLinksContainer && navLinksContainer.classList.contains("active")) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener("click", closeMobileNav);
  }

  navAnchors.forEach((link) => {
    link.addEventListener("click", closeMobileNav);
  });

  // --------------------------------------------------------------------------
  // Smooth Anchor Navigation
  // --------------------------------------------------------------------------
  function getNavOffset() {
    return nav ? nav.offsetHeight + 16 : 80;
  }

  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - getNavOffset());
    window.scrollTo({
      top,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
    if (history.pushState) {
      history.pushState(null, "", selector);
    }
  }

  document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#page-top") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        if (history.pushState && hash) history.pushState(null, "", hash);
        return;
      }
      if (document.querySelector(hash)) {
        e.preventDefault();
        scrollToTarget(hash);
      }
    });
  });

  document.querySelectorAll("[data-scroll-top]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  });

  // --------------------------------------------------------------------------
  // Scroll Progress, Nav Scrolled State & Active Scroll-Spy
  // --------------------------------------------------------------------------
  let ticking = false;

  function setActiveNav(id) {
    navAnchors.forEach((a) => {
      const isActive = a.getAttribute("href") === `#${id}`;
      a.classList.toggle("active", isActive);
      if (isActive) {
        a.setAttribute("aria-current", "true");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (nav) nav.classList.toggle("scrolled", y > 24);
      if (scrollProgress) {
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
        scrollProgress.style.width = `${pct.toFixed(2)}%`;
      }

      if (scrollTopBtn) {
        scrollTopBtn.classList.toggle("is-visible", y > 380);
      }

      // Active section detection (with bottom-of-page fallback for Contact)
      if (docHeight > 0 && y >= docHeight - 60 && sections.length) {
        setActiveNav(sections[sections.length - 1].id);
      } else {
        const marker = y + getNavOffset() + 80;
        let currentId = sections.length ? sections[0].id : "";
        for (const sec of sections) {
          if (sec.offsetTop <= marker) {
            currentId = sec.id;
          }
        }
        if (currentId) setActiveNav(currentId);
      }

      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Hide floating scroll-to-top button when footer is visible (prevents overlap)
  if (footer && scrollTopBtn && "IntersectionObserver" in window) {
    const footerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          scrollTopBtn.classList.toggle("is-hidden-footer", entry.isIntersecting);
        });
      },
      { threshold: 0.1 }
    );
    footerObserver.observe(footer);
  }

  // --------------------------------------------------------------------------
  // Interactive Terminal Tabs (Accessible + Keyboard Arrow Support + Copy)
  // --------------------------------------------------------------------------
  const tabBtns = Array.from(document.querySelectorAll(".terminal-tab-btn"));
  const tabPanels = Array.from(document.querySelectorAll(".terminal-code"));
  const terminalCopyBtn = document.getElementById("terminal-copy-btn");

  function switchTerminalTab(tabName, focusTab = false) {
    tabBtns.forEach((btn) => {
      const active = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("tabindex", active ? "0" : "-1");
      if (active && focusTab) btn.focus();
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
  }

  window.switchTerminalTab = switchTerminalTab;

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      switchTerminalTab(btn.getAttribute("data-tab"));
    });

    btn.addEventListener("keydown", (e) => {
      let nextIdx = -1;
      if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabBtns.length;
      else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabBtns.length) % tabBtns.length;
      else if (e.key === "Home") nextIdx = 0;
      else if (e.key === "End") nextIdx = tabBtns.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        switchTerminalTab(tabBtns[nextIdx].getAttribute("data-tab"), true);
      }
    });
  });

  if (terminalCopyBtn) {
    terminalCopyBtn.addEventListener("click", () => {
      const activePanel = document.querySelector(".terminal-code.active code");
      const activeTab = document.querySelector(".terminal-tab-btn.active");
      if (!activePanel) return;
      const label = activeTab ? activeTab.textContent.trim() : "snippet";
      copyText(activePanel.textContent.trim(), `Copied ${label} snippet`);
      const icon = terminalCopyBtn.querySelector("i");
      if (icon) {
        icon.classList.remove("fa-copy");
        icon.classList.add("fa-check");
        window.setTimeout(() => {
          icon.classList.remove("fa-check");
          icon.classList.add("fa-copy");
        }, 1600);
      }
    });
  }

  // --------------------------------------------------------------------------
  // Project Category Filter
  // --------------------------------------------------------------------------
  const filterBtns = Array.from(document.querySelectorAll(".filter-pill"));
  const projectCards = Array.from(document.querySelectorAll("#projects-grid .project-card"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      projectCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const visible = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !visible);
        if (visible) {
          card.classList.add("is-revealed");
        }
      });
    });
  });

  // --------------------------------------------------------------------------
  // Command Palette (Cmd+K / Ctrl+K + Full Keyboard Navigation)
  // --------------------------------------------------------------------------
  const cmdPalette = document.getElementById("cmd-palette");
  const cmdInput = document.getElementById("cmd-search-input");
  const cmdCloseBtn = document.getElementById("cmd-close-btn");
  const cmdGroups = Array.from(document.querySelectorAll(".cmd-group"));
  const cmdItems = Array.from(document.querySelectorAll(".cmd-item"));
  const cmdEmptyState = document.getElementById("cmd-empty-state");
  let lastFocusedElement = null;
  let selectedIndex = 0;

  function getVisibleCmdItems() {
    return cmdItems.filter((item) => item.style.display !== "none");
  }

  function updateCmdSelection(index) {
    const visible = getVisibleCmdItems();
    cmdItems.forEach((item) => item.classList.remove("selected"));
    if (!visible.length) {
      selectedIndex = -1;
      return;
    }
    selectedIndex = (index + visible.length) % visible.length;
    const active = visible[selectedIndex];
    active.classList.add("selected");
    active.scrollIntoView({ block: "nearest" });
  }

  function filterCommands(rawQuery) {
    const query = rawQuery.toLowerCase().trim();
    let totalVisible = 0;

    cmdGroups.forEach((group) => {
      const items = Array.from(group.querySelectorAll(".cmd-item"));
      let groupVisible = 0;
      items.forEach((item) => {
        const match = !query || item.textContent.toLowerCase().includes(query);
        item.style.display = match ? "" : "none";
        if (match) {
          groupVisible += 1;
          totalVisible += 1;
        }
      });
      group.classList.toggle("is-empty", groupVisible === 0);
    });

    if (cmdEmptyState) {
      cmdEmptyState.classList.toggle("show", totalVisible === 0);
      if (totalVisible === 0) {
        cmdEmptyState.textContent = `No matching commands found for "${rawQuery.trim()}"`;
      }
    }

    updateCmdSelection(0);
  }

  function openCommandPalette() {
    if (!cmdPalette) return;
    closeMobileNav();
    lastFocusedElement = document.activeElement;
    cmdPalette.classList.add("open");
    document.body.classList.add("modal-open");
    if (cmdInput) {
      cmdInput.value = "";
      filterCommands("");
      cmdInput.focus();
    }
  }

  function closeCommandPalette() {
    if (!cmdPalette || !cmdPalette.classList.contains("open")) return;
    cmdPalette.classList.remove("open");
    document.body.classList.remove("modal-open");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  window.openCommandPalette = openCommandPalette;
  window.closeCommandPalette = closeCommandPalette;

  function executeCommandItem(item) {
    if (!item) return;
    const action = item.getAttribute("data-action");
    const target = item.getAttribute("data-target") || "";
    closeCommandPalette();

    if (action === "navigate") {
      // Ensure target project card is visible even if filtered out
      const el = document.querySelector(target);
      if (el && el.classList.contains("is-hidden")) {
        const allFilter = document.querySelector('.filter-pill[data-filter="all"]');
        if (allFilter) allFilter.click();
      }
      scrollToTarget(target);
    } else if (action === "copy-email") {
      window.copyEmailToClipboard(target || "owaisnaim9@gmail.com");
    } else if (action === "open-url") {
      window.open(target, "_blank", "noopener,noreferrer");
    } else if (action === "email") {
      window.location.href = target;
    }
  }

  const desktopTrigger = document.getElementById("cmd-trigger-desktop");
  const mobileTrigger = document.getElementById("cmd-trigger-mobile");
  if (desktopTrigger) desktopTrigger.addEventListener("click", openCommandPalette);
  if (mobileTrigger) mobileTrigger.addEventListener("click", openCommandPalette);
  if (cmdCloseBtn) cmdCloseBtn.addEventListener("click", closeCommandPalette);

  if (cmdPalette) {
    cmdPalette.addEventListener("click", (e) => {
      if (e.target === cmdPalette) closeCommandPalette();
    });
  }

  if (cmdInput) {
    cmdInput.addEventListener("input", () => filterCommands(cmdInput.value));
    cmdInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        updateCmdSelection(selectedIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        updateCmdSelection(selectedIndex - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const visible = getVisibleCmdItems();
        if (selectedIndex >= 0 && visible[selectedIndex]) {
          executeCommandItem(visible[selectedIndex]);
        }
      }
    });
  }

  cmdItems.forEach((item) => {
    item.addEventListener("click", () => executeCommandItem(item));
    item.addEventListener("mouseenter", () => {
      const visible = getVisibleCmdItems();
      const idx = visible.indexOf(item);
      if (idx >= 0) updateCmdSelection(idx);
    });
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdPalette && cmdPalette.classList.contains("open")) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
    } else if (e.key === "Escape") {
      closeCommandPalette();
      closeMobileNav();
    }
  });

  // --------------------------------------------------------------------------
  // Animated Stat Counters (Tabular Nums, Reduced-Motion Safe)
  // --------------------------------------------------------------------------
  function initStatCounters() {
    const counters = Array.from(document.querySelectorAll(".metric-num[data-target]"));
    const metricsEl = document.getElementById("metrics");
    if (!counters.length || !metricsEl || prefersReducedMotion || !("IntersectionObserver" in window)) {
      return;
    }

    let animated = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || animated) return;
        animated = true;
        observer.disconnect();

        counters.forEach((counter) => {
          const target = parseFloat(counter.getAttribute("data-target"));
          const prefix = counter.getAttribute("data-prefix") || "";
          const suffix = counter.getAttribute("data-suffix") || "";
          const isDecimal = target % 1 !== 0;
          const duration = 1100;
          let startTime = null;

          const tick = (now) => {
            if (!startTime) startTime = now;
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = eased * target;

            counter.textContent = isDecimal
              ? `${prefix}${value.toFixed(1)}${suffix}`
              : `${prefix}${Math.round(value).toLocaleString()}${suffix}`;

            if (progress < 1) {
              window.requestAnimationFrame(tick);
            } else {
              counter.textContent = isDecimal
                ? `${prefix}${target.toFixed(1)}${suffix}`
                : `${prefix}${target.toLocaleString()}${suffix}`;
            }
          };

          window.requestAnimationFrame(tick);
        });
      },
      { threshold: 0.25 }
    );

    observer.observe(metricsEl);
  }

  // --------------------------------------------------------------------------
  // Subtle Scroll Reveal
  // --------------------------------------------------------------------------
  function initScrollReveal() {
    const elements = Array.from(document.querySelectorAll(".reveal"));
    if (!elements.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  initStatCounters();
  initScrollReveal();
})();
