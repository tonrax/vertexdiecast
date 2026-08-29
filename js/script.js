/* ============================================================
   VERTEX DICAST — Shared site behaviour (js/script.js)
   Vanilla JavaScript only. No dependencies.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Helpers ---------- */
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Active nav link ---------- */
  function setActiveNav() {
    var path = location.pathname.split("/").pop() || "index.html";
    $$("[data-nav]").forEach(function (link) {
      var href = link.getAttribute("href");
      if (href === path) link.classList.add("active");
      else link.classList.remove("active");
    });
  }

  /* ---------- Sticky header shadow ---------- */
  function initHeaderScroll() {
    var header = $(".site-header");
    if (!header) return;
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add("scrolled");
      else header.classList.remove("scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  function initMobileNav() {
    var toggle = $(".nav-toggle");
    var panel = $(".mobile-nav");
    if (!toggle || !panel) return;

    function open() {
      toggle.setAttribute("aria-expanded", "true");
      panel.classList.add("open");
      document.body.classList.add("nav-open");
    }
    function close() {
      toggle.setAttribute("aria-expanded", "false");
      panel.classList.remove("open");
      document.body.classList.remove("nav-open");
    }

    toggle.addEventListener("click", function () {
      if (panel.classList.contains("open")) close();
      else open();
    });

    // Close on link click
    $$("a", panel).forEach(function (a) {
      a.addEventListener("click", close);
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("open")) {
        close();
        toggle.focus();
      }
    });

    // Reset on resize to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) close();
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  function initReveal() {
    var els = $$(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Animated counters ---------- */
  function initCounters() {
    var counters = $$("[data-count]");
    if (!counters.length) return;
    var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };

    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var dur = 1600;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var val = target * easeOut(p);
        el.textContent = val.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suffix;
      }
      requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      counters.forEach(run);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          run(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Back to top ---------- */
  function initBackToTop() {
    var btn = $(".to-top");
    if (!btn) return;
    window.addEventListener("scroll", function () {
      if (window.scrollY > 600) btn.classList.add("show");
      else btn.classList.remove("show");
    }, { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Accordion ---------- */
  function initAccordion() {
    $$(".accordion-trigger").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var panel = trigger.nextElementSibling;
        var expanded = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", String(!expanded));
        if (expanded) {
          panel.style.maxHeight = "0";
        } else {
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    });
  }

  /* ---------- Machinery tabs ---------- */
  function initMachineryTabs() {
    var tabBtns = $$(".machinery-tab");
    if (!tabBtns.length) return;
    tabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-target");
        tabBtns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        $$(".machinery-panel").forEach(function (p) { p.classList.remove("active"); });
        var panel = $("#" + target);
        if (panel) panel.classList.add("active");
      });
    });
  }

  /* ---------- Lightbox gallery ---------- */
  function initLightbox() {
    var triggers = $$("[data-lightbox]");
    if (!triggers.length) return;
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML = '<button class="lightbox-close" aria-label="Close">&times;</button><img alt="Enlarged photograph">';
    document.body.appendChild(box);
    var img = $("img", box);
    var closeBtn = $(".lightbox-close", box);

    function open(src, alt) {
      img.src = src;
      img.alt = alt || "";
      box.classList.add("open");
      document.body.classList.add("nav-open");
      closeBtn.focus();
    }
    function close() {
      box.classList.remove("open");
      document.body.classList.remove("nav-open");
    }
    triggers.forEach(function (t) {
      t.style.cursor = "pointer";
      t.addEventListener("click", function () {
        open(t.src, t.alt);
      });
    });
    closeBtn.addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && box.classList.contains("open")) close();
    });
  }

  /* ---------- Form validation ---------- */
  function initForm(formId) {
    var form = document.getElementById(formId);
    if (!form) return null;

    function setInvalid(field, show) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      if (show) wrap.classList.add("invalid");
      else wrap.classList.remove("invalid");
    }

    function validateField(field) {
      var valid = true;
      if (field.required && !field.value.trim()) valid = false;
      if (field.type === "email" && field.value.trim()) {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
      }
      if (field.type === "tel" && field.value.trim()) {
        valid = /^[0-9 +()\-]{7,20}$/.test(field.value.trim());
      }
      setInvalid(field, !valid);
      return valid;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fields = $$("input, select, textarea", form);
      var ok = true;
      fields.forEach(function (f) {
        if (f.type === "file" || f.type === "hidden") return;
        if (!validateField(f)) ok = false;
      });
      if (ok) onValidSubmit(form);
    });

    // live clear errors
    $$("input, select, textarea", form).forEach(function (f) {
      f.addEventListener("input", function () { setInvalid(f, false); });
    });

    return form;
  }

  function onValidSubmit(form) {
    var success = $(".form-success", form);
    if (success) {
      success.classList.add("show");
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    form.reset();
    // hide success after a while
    setTimeout(function () {
      if (success) success.classList.remove("show");
    }, 8000);
  }

  /* ---------- Smooth anchor scroll (same page) ---------- */
  function initSmoothAnchors() {
    $$('a[href^="#"]').forEach(function (a) {
      var href = a.getAttribute("href");
      if (href === "#" || href.length < 2) return;
      a.addEventListener("click", function (e) {
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  /* ---------- Parallax (subtle) ---------- */
  function initParallax() {
    var els = $$("[data-parallax]");
    if (!els.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ticking = false;
    function update() {
      els.forEach(function (el) {
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0.15;
        var rect = el.getBoundingClientRect();
        var offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed * -1;
        el.style.transform = "translate3d(0," + offset.toFixed(1) + "px,0)";
      });
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ---------- Bootstrap ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    setActiveNav();
    initHeaderScroll();
    initMobileNav();
    initReveal();
    initCounters();
    initBackToTop();
    initAccordion();
    initMachineryTabs();
    initLightbox();
    initSmoothAnchors();
    initParallax();
    // Forms
    initForm("contactForm");
    initForm("quoteForm");
  });
})();
