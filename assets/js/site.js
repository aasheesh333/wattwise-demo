/* WATTWISE — interactions */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window) || reduce) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealObs.observe(el); });

    /* Safety net: fast or programmatic scrolling should never leave content hidden */
    function sweep() {
      revealEls.forEach(function (el) {
        if (el.classList.contains("is-in")) return;
        var top = el.getBoundingClientRect().top;
        if (top < window.innerHeight * 0.94) {
          el.classList.add("is-in");
          revealObs.unobserve(el);
        }
      });
    }
    window.addEventListener("scroll", sweep, { passive: true });
    window.addEventListener("resize", sweep, { passive: true });
    window.addEventListener("load", sweep);
    window.setTimeout(sweep, 900);
    sweep();
  }

  /* Number counters */
  function formatCount(value, decimals) {
    return value.toLocaleString("en-IN", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function runCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    if (isNaN(target)) return;
    if (reduce) { el.textContent = prefix + formatCount(target, decimals) + suffix; return; }
    var start = performance.now();
    var duration = 1400;
    function tick(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + formatCount(target * eased, decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = prefix + formatCount(target, decimals) + suffix;
    }
    requestAnimationFrame(tick);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (!("IntersectionObserver" in window)) {
    counters.forEach(runCounter);
  } else {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countObs.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countObs.observe(el); });
  }

  /* Main enquiry form (demo only) */
  var form = document.getElementById("enquiryForm");
  var success = document.getElementById("formSuccess");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      form.classList.add("is-hidden");
      if (success) {
        success.classList.add("is-visible");
        success.focus({ preventScroll: true });
        success.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      }
    });
    var resetBtn = document.getElementById("formReset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        form.classList.remove("is-hidden");
        if (success) success.classList.remove("is-visible");
        var first = form.querySelector("input");
        if (first) first.focus();
      });
    }
  }

  /* Short "get benefit" form (demo only) */
  var quick = document.getElementById("quickForm");
  if (quick) {
    quick.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!quick.checkValidity()) { quick.reportValidity(); return; }
      var note = document.getElementById("quickSuccess");
      if (note) {
        note.classList.add("is-visible");
        note.focus({ preventScroll: true });
      }
      quick.reset();
    });
  }

  /* Prefill the contact form service from links such as ?service=solar */
  var interest = document.getElementById("interest");
  if (interest && window.URLSearchParams) {
    var requested = new URLSearchParams(window.location.search).get("service");
    var allowed = ["bill", "audits", "utility", "solar", "ev", "review"];
    if (requested && allowed.indexOf(requested) !== -1) {
      interest.value = requested;
    }
  }
})();
