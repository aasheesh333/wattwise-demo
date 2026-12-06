/* WATTWISE — shared header, footer and navigation */
(function () {
  "use strict";

  var page = document.body.getAttribute("data-page") || "";
  var headerMount = document.getElementById("site-header");
  var footerMount = document.getElementById("site-footer");

  var links = [
    { id: "home", label: "Home", href: "index.html" },
    { id: "services", label: "Services", href: "services.html" },
    { id: "calculator", label: "Solar Calculator", href: "solar-calculator.html" },
    { id: "about", label: "About", href: "about.html" },
    { id: "insights", label: "Blog", href: "insights.html" },
    { id: "contact", label: "Contact", href: "contact.html" }
  ];

  function icon(id, cls) {
    return '<svg class="icon ' + (cls || "") + '" aria-hidden="true"><use href="#i-' + id + '"></use></svg>';
  }

  var brandMark =
    '<span class="brand-mark" aria-hidden="true">' +
    '  <svg viewBox="0 0 24 24" fill="none"><path d="M13.5 2 4.8 14.2h5.6L9 22l9-12.6h-5.6L13.5 2Z" fill="currentColor"/></svg>' +
    '</span>';

  function brand() {
    return '<a class="brand" href="index.html" aria-label="WattWise home">' +
      brandMark +
      '<span class="brand-text">' +
      '  <span class="brand-name">WATTWISE</span>' +
      '  <span class="brand-sub">Power consulting</span>' +
      '</span>' +
      '</a>';
  }

  var navLinks = links.map(function (l) {
    var active = l.id === page;
    return '<li><a href="' + l.href + '"' + (active ? ' aria-current="page"' : "") + '>' + l.label + '</a></li>';
  }).join("");

  if (headerMount) {
    headerMount.innerHTML = [
      '<div class="topbar">',
      '  <div class="container topbar-inner">',
      '    <span class="topbar-tag">Power consulting · Pan-India</span>',
      '    <a href="mailto:hello@wattwise.in">' + icon("mail") + ' hello@wattwise.in</a>',
      '    <a href="tel:+912240000000">' + icon("phone") + ' +91 22 4000 0000</a>',
      '  </div>',
      '</div>',
      '<header class="masthead" id="siteHeader">',
      '  <div class="container masthead-inner">',
      '    ' + brand(),
      '    <nav class="site-nav" aria-label="Primary">',
      '      <button class="menu-button" type="button" aria-expanded="false" aria-controls="site-menu">',
      '        <span>Menu</span>' + icon("menu", "icon--sm"),
      '      </button>',
      '      <ul class="site-menu" id="site-menu">',
      '        ' + navLinks,
      '        <li><a class="menu-cta" href="contact.html">Get free audit</a></li>',
      '      </ul>',
      '    </nav>',
      '    <div class="header-cta">',
      '      <a class="header-phone" href="tel:+912240000000">' + icon("phone-call", "icon--sm") + ' +91 22 4000 0000</a>',
      '      <a class="btn btn--orange btn--sm" href="contact.html">Get free audit</a>',
      '    </div>',
      '  </div>',
      '</header>'
    ].join("\n");

    var header = document.getElementById("siteHeader");
    var inner = header.querySelector(".masthead-inner");
    var nav = header.querySelector(".site-nav");
    var menu = document.getElementById("site-menu");
    var button = header.querySelector(".menu-button");

    function setOpen(open) {
      menu.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function measure() {
      header.classList.remove("is-compact");
      menu.classList.remove("is-open");
      button.setAttribute("aria-expanded", "false");
      var fits = inner.scrollWidth <= inner.clientWidth + 1 && window.innerWidth >= 900;
      header.classList.toggle("is-compact", !fits);
    }

    button.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!menu.classList.contains("is-open"));
    });
    document.addEventListener("click", function (e) {
      if (!menu.classList.contains("is-open")) return;
      if (e.target.closest("#site-menu") || e.target.closest(".menu-button")) return;
      setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    if ("ResizeObserver" in window) {
      new ResizeObserver(measure).observe(inner);
    }
    window.addEventListener("resize", measure, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        header.classList.toggle("is-stuck", window.scrollY > 12);
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  if (footerMount) {
    footerMount.innerHTML = [
      '<footer class="site-footer">',
      '  <div class="container">',
      '    <div class="footer-main">',
      '      <div class="footer-brand">',
      '        ' + brand(),
      '        <p>WattWise helps data centres, hotels, hospitals, IT parks and industry pay less for power and stay compliant — with utility-grade expertise on the client side of the table.</p>',
      '        <div class="footer-social">',
      '          <a href="https://www.linkedin.com" target="_blank" rel="noopener" aria-label="WattWise on LinkedIn">' + icon("linkedin", "icon--sm") + '</a>',
      '          <a href="https://www.instagram.com" target="_blank" rel="noopener" aria-label="WattWise on Instagram">' + icon("instagram", "icon--sm") + '</a>',
      '          <a href="https://x.com" target="_blank" rel="noopener" aria-label="WattWise on X">' + icon("x", "icon--sm") + '</a>',
      '        </div>',
      '      </div>',
      '      <div class="footer-col">',
      '        <h4>Company</h4>',
      '        <ul>',
      '          <li><a href="about.html">About us</a></li>',
      '          <li><a href="about.html#why">Why choose us</a></li>',
      '          <li><a href="about.html#team">Our team</a></li>',
      '          <li><a href="insights.html">Blog</a></li>',
      '          <li><a href="contact.html">Contact</a></li>',
      '        </ul>',
      '      </div>',
      '      <div class="footer-col">',
      '        <h4>Services</h4>',
      '        <ul>',
      '          <li><a href="services.html#bill">Energy bill optimisation</a></li>',
      '          <li><a href="services.html#audits">Energy &amp; safety audits</a></li>',
      '          <li><a href="services.html#utility">Utility engagement</a></li>',
      '          <li><a href="services.html#solar">Solar &amp; renewables</a></li>',
      '          <li><a href="services.html#ev">EV charging solutions</a></li>',
      '          <li><a href="solar-calculator.html">Solar savings calculator</a></li>',
      '        </ul>',
      '      </div>',
      '      <div class="footer-col">',
      '        <h4>Head office</h4>',
      '        <address>Level 7, One BKC, G Block<br>Bandra Kurla Complex<br>Mumbai, Maharashtra 400051<br><br><a href="mailto:hello@wattwise.in">hello@wattwise.in</a><br><a href="tel:+912240000000">+91 22 4000 0000</a></address>',
      '      </div>',
      '    </div>',
      '    <div class="footer-bottom">',
      '      <span>&copy; <span id="year">2026</span> WattWise Consulting. Demo concept — a fictional brand.</span>',
      '      <nav aria-label="Footer"><a href="index.html">Home</a><a href="services.html">Services</a><a href="solar-calculator.html">Solar calculator</a><a href="contact.html">Contact</a><a href="insights.html">Blog</a><a href="privacy-policy.html">Privacy</a><a href="terms-and-conditions.html">Terms</a><a href="cookie-policy.html">Cookies</a><a href="disclaimer.html">Disclaimer</a></nav>',
      '    </div>',
      '    <p class="footer-disclaimer">Client names, logos, testimonials and performance figures shown on this demo site are illustrative placeholders, not verified claims. Solar calculator results are indicative estimates, not quotations. Forms are front-end only — nothing is stored or sent.</p>',
      '  </div>',
      '</footer>'
    ].join("\n");

    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  }
})();
