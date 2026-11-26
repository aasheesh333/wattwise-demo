/* WATTWISE — shared header, footer and navigation */
(function () {
  "use strict";

  var page = document.body.getAttribute("data-page") || "";
  var headerMount = document.getElementById("site-header");
  var footerMount = document.getElementById("site-footer");

  var links = [
    { id: "home", label: "Home", href: "index.html" },
    { id: "services", label: "Services", href: "services.html" },
    { id: "about", label: "About", href: "about.html" },
    { id: "insights", label: "Insights", href: "insights.html" },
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
      '<header class="site-header" id="siteHeader">',
      '  <div class="header-progress" aria-hidden="true"><span id="scrollProgress"></span></div>',
      '  <div class="container header-inner">',
      '    ' + brand(),
      '    <nav class="site-nav" aria-label="Primary">',
      '      <button class="menu-button" type="button" popovertarget="site-menu" popovertargetaction="toggle" aria-controls="site-menu">',
      '        <span>Menu</span>',
      '        ' + icon("menu", "icon--sm"),
      '      </button>',
      '      <ul class="site-menu" id="site-menu" popover="auto">',
      '        ' + navLinks,
      '        <li><a class="menu-cta" href="contact.html">Free bill review ' + icon("arrow-up-right", "icon--sm") + '</a></li>',
      '      </ul>',
      '    </nav>',
      '    <div class="header-actions">',
      '      <a class="header-phone" href="mailto:hello@wattwise.in">' + icon("mail", "icon--sm") + ' hello@wattwise.in</a>',
      '      <a class="btn btn--lime btn--sm" href="contact.html">Free bill review ' + icon("arrow-up-right", "icon--sm") + '</a>',
      '    </div>',
      '  </div>',
      '</header>'
    ].join("\n");

    var header = document.getElementById("siteHeader");
    var inner = header.querySelector(".header-inner");
    var menu = document.getElementById("site-menu");
    var progress = document.getElementById("scrollProgress");

    function setCollapsed(collapsed) {
      var wasOpen = false;
      try { wasOpen = menu.matches(":popover-open"); } catch (err) { wasOpen = false; }
      if (wasOpen) menu.hidePopover();
      if (collapsed) {
        menu.setAttribute("popover", "auto");
      } else {
        menu.removeAttribute("popover");
      }
      header.classList.toggle("is-wide", !collapsed);
      if (wasOpen && collapsed) menu.showPopover();
    }

    function measure() {
      var wasOpen = false;
      try { wasOpen = menu.matches(":popover-open"); } catch (err) { wasOpen = false; }
      if (wasOpen) menu.hidePopover();
      menu.removeAttribute("popover");
      header.classList.add("is-wide", "is-measuring");
      var fits = inner.scrollWidth <= inner.clientWidth + 1 && window.innerWidth >= 900;
      header.classList.remove("is-measuring");
      if (fits) {
        header.classList.add("is-wide");
        if (wasOpen) menu.showPopover();
      } else {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasOpen) menu.showPopover();
      }
    }

    if ("ResizeObserver" in window) {
      var ro = new ResizeObserver(measure);
      ro.observe(inner);
      ro.observe(menu);
    }
    window.addEventListener("resize", measure, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a") && menu.matches(":popover-open")) menu.hidePopover();
    });

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY || document.documentElement.scrollTop;
        header.classList.toggle("is-scrolled", y > 24);
        if (progress) {
          var max = document.documentElement.scrollHeight - window.innerHeight;
          progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
        }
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
      '    <div class="footer-top">',
      '      <div>',
      '        ' + brand(),
      '        <p class="footer-statement">Lower power costs. <em>Zero compliance surprises.</em></p>',
      '      </div>',
      '      <div class="footer-news">',
      '        <h4 class="eyebrow eyebrow--light" style="color:var(--lime)">The power brief</h4>',
      '        <p style="margin-top:.8rem">One useful read a month on tariffs, open access, solar and the rules that move your power bill.</p>',
      '        <form class="news-form" id="newsForm">',
      '          <label class="sr-only" for="newsEmail">Email address</label>',
      '          <input id="newsEmail" name="email" type="email" placeholder="you@company.com" required>',
      '          <button class="btn btn--lime btn--sm" type="submit">Subscribe</button>',
      '        </form>',
      '        <p class="news-note" id="newsNote">Demo only. No emails will be sent.</p>',
      '      </div>',
      '    </div>',
      '    <div class="footer-cols">',
      '      <div class="footer-col">',
      '        <h4>Company</h4>',
      '        <ul>',
      '          <li><a href="about.html">About WattWise</a></li>',
      '          <li><a href="about.html#why">Why WattWise</a></li>',
      '          <li><a href="about.html#team">Leadership</a></li>',
      '          <li><a href="insights.html">Insights</a></li>',
      '          <li><a href="contact.html">Contact</a></li>',
      '        </ul>',
      '      </div>',
      '      <div class="footer-col">',
      '        <h4>Services</h4>',
      '        <ul>',
      '          <li><a href="services.html#bill">Bill optimization</a></li>',
      '          <li><a href="services.html#audits">Energy &amp; safety audits</a></li>',
      '          <li><a href="services.html#infrastructure">Power infrastructure</a></li>',
      '          <li><a href="services.html#compliance">Compliance &amp; closure</a></li>',
      '          <li><a href="services.html#solar">Solar, open access &amp; EV</a></li>',
      '        </ul>',
      '      </div>',
      '      <div class="footer-col">',
      '        <h4>Explore</h4>',
      '        <ul>',
      '          <li><a href="index.html#results">Client results</a></li>',
      '          <li><a href="index.html#sectors">Sectors we serve</a></li>',
      '          <li><a href="index.html#process">How we work</a></li>',
      '          <li><a href="services.html#faq">FAQs</a></li>',
      '          <li><a href="contact.html">Free bill review</a></li>',
      '        </ul>',
      '      </div>',
      '      <div class="footer-col">',
      '        <h4>Head office</h4>',
      '        <address>Level 7, One BKC, G Block<br>Bandra Kurla Complex<br>Mumbai, Maharashtra 400051<br><br><a href="mailto:hello@wattwise.in">hello@wattwise.in</a><br><a href="tel:+912240000000">+91 22 4000 0000</a></address>',
      '      </div>',
      '    </div>',
      '    <div class="footer-bottom">',
      '      <span>&copy; <span id="year">2026</span> WattWise Consulting. Demo concept — a fictional brand.</span>',
      '      <div class="footer-social">',
      '        <a href="https://www.linkedin.com" target="_blank" rel="noopener" aria-label="WattWise on LinkedIn">' + icon("linkedin", "icon--sm") + '</a>',
      '        <a href="https://www.instagram.com" target="_blank" rel="noopener" aria-label="WattWise on Instagram">' + icon("instagram", "icon--sm") + '</a>',
      '        <a href="https://x.com" target="_blank" rel="noopener" aria-label="WattWise on X">' + icon("x", "icon--sm") + '</a>',
      '      </div>',
      '      <div class="footer-legal"><a href="index.html">Home</a><a href="contact.html">Contact</a></div>',
      '    </div>',
      '    <p class="footer-disclaimer" style="padding-bottom:1.5rem;font-size:.65rem;color:rgba(244,240,231,.35);max-width:70ch">Client names, logos, testimonials and performance figures shown on this demo site are illustrative placeholders, not verified claims.</p>',
      '    <div class="footer-word" aria-hidden="true">WATTWISE</div>',
      '  </div>',
      '</footer>'
    ].join("\n");

    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  }
})();
