/* EMENCI — site interactions (vanilla JS, no dependencies) */
(function () {
  "use strict";
  var body = document.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader: rocket shakes, launches, smoke fills, fade ---------- */
  var pre = document.getElementById("preloader");
  function runLoader() {
    if (!pre) return;
    var rocket = pre.querySelector(".rocket");
    var smoke = pre.querySelector(".smoke");
    if (reduce) { pre.classList.add("done"); return; }
    setTimeout(function () { rocket && rocket.classList.add("shake"); }, 300);
    setTimeout(function () { rocket && rocket.classList.remove("shake"); rocket && rocket.classList.add("launch"); }, 900);
    setTimeout(function () { smoke && smoke.classList.add("fill"); }, 1100);
    setTimeout(function () { pre.classList.add("done"); body.classList.remove("no-scroll"); document.dispatchEvent(new Event("emenci:ready")); }, 2300);
  }
  if (pre) body.classList.add("no-scroll");
  if (document.readyState === "complete") runLoader();
  else window.addEventListener("load", runLoader);
  // safety: never block the page longer than 5s
  setTimeout(function () { if (pre) { pre.classList.add("done"); body.classList.remove("no-scroll"); } }, 5000);

  /* ---------- Sticky header + scroll-to-top ---------- */
  var header = document.querySelector(".site-header");
  var toTop = document.querySelector(".to-top");
  function onScroll() {
    var y = window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 50);
    if (toTop) toTop.classList.toggle("show", y > 500);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- Slide-in side navigation ---------- */
  function toggleNav(open) {
    body.classList.toggle("nav-active", open);
    if (window.__lenis) { open ? window.__lenis.stop() : window.__lenis.start(); }
    var btn = document.querySelector(".menu-open");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  document.querySelectorAll(".menu-open").forEach(function (b) { b.addEventListener("click", function () { toggleNav(true); }); });
  document.querySelectorAll(".menu-close, .nav-overlay").forEach(function (b) { b.addEventListener("click", function () { toggleNav(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") toggleNav(false); });

  /* ---------- Scroll-down button ---------- */
  var sd = document.querySelector(".scroll-down");
  if (sd) sd.addEventListener("click", function (e) {
    e.preventDefault();
    var t = document.querySelector(sd.getAttribute("href"));
    if (t) { if (window.__lenis) window.__lenis.scrollTo(t, { offset: -70 }); else window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - 70, behavior: "smooth" }); }
  });

  /* ---------- WOW-style reveal on scroll ---------- */
  var wows = document.querySelectorAll(".wow");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          var el = en.target;
          var d = el.getAttribute("data-wow-delay");
          if (d) el.style.animationDelay = d;
          el.classList.add("animated");
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12 });
    wows.forEach(function (el) { io.observe(el); });
  } else {
    wows.forEach(function (el) { el.classList.add("animated"); });
  }

  /* ---------- Counters (count up when visible) ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function countUp(el) {
    var end = parseInt(el.getAttribute("data-count"), 10), start = null, dur = 2000;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.floor(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step); else el.textContent = end;
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- Carousel (loop, autoplay, arrows, centre highlight, swipe) ---------- */
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var track = root.querySelector(".track");
    var originals = Array.prototype.slice.call(track.children);
    var n = originals.length;
    if (!n) return;
    var auto = parseInt(root.getAttribute("data-autoplay") || "0", 10);
    var centre = root.hasAttribute("data-center");
    // clone a full set on each side for seamless looping
    originals.forEach(function (s) { var c = s.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
    originals.slice().reverse().forEach(function (s) { var c = s.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.insertBefore(c, track.firstChild); });
    var slides = track.children;
    var index = n; // first real slide
    function perView() { return Math.round(root.clientWidth / slides[0].offsetWidth) || 1; }
    function go(i, animate) {
      index = i;
      track.style.transition = animate === false ? "none" : "";
      var w = slides[0].offsetWidth;
      track.style.transform = "translateX(" + (-index * w) + "px)";
      if (centre) {
        var mid = index + Math.floor(perView() / 2);
        Array.prototype.forEach.call(slides, function (s, k) { s.classList.toggle("center", k === mid); });
      }
    }
    track.addEventListener("transitionend", function (e) {
      if (e.target !== track) return;
      if (index >= 2 * n) go(index - n, false);
      if (index < n) go(index + n, false);
    });
    function next() { go(index + 1); }
    function prev() { go(index - 1); }
    var navId = root.getAttribute("data-nav");
    var nav = navId ? document.getElementById(navId) : null;
    if (nav) {
      nav.querySelector(".prev").addEventListener("click", function () { prev(); restart(); });
      nav.querySelector(".next").addEventListener("click", function () { next(); restart(); });
    }
    var timer;
    function restart() { if (!auto || reduce) return; clearInterval(timer); timer = setInterval(next, auto); }
    root.addEventListener("mouseenter", function () { clearInterval(timer); });
    root.addEventListener("mouseleave", restart);
    var sx = null;
    root.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); restart(); }
      sx = null;
    });
    window.addEventListener("resize", function () { go(index, false); });
    window.addEventListener("load", function () { go(index, false); });
    if ("ResizeObserver" in window) new ResizeObserver(function () { go(index, false); }).observe(root);
    go(index, false);
    restart();
  });

  /* ---------- Hero particles (floating hexagons in brand colours) ---------- */
  var cv = document.getElementById("particles");
  if (cv && !reduce) {
    var ctx = cv.getContext("2d"), parts = [], W, H, dpr = window.devicePixelRatio || 1;
    var cols = document.body.classList.contains("dark-hero") ? ["#C7F4FF", "#29ABE2", "#5fdcf7", "#ffffff", "#0D7BDB"] : ["#29ABE2", "#1A6C8B", "#0D7BDB", "#9fe6fb", "#181C23"];
    function size() { W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener("resize", size);
    var count = Math.min(26, Math.floor(W / 50));
    for (var i = 0; i < count; i++) parts.push({ x: Math.random() * W, y: Math.random() * H, r: 3 + Math.random() * 7, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .5, c: cols[i % cols.length], a: Math.random() * 6, va: (Math.random() - .5) * .01, o: .25 + Math.random() * .5, fill: Math.random() > .5 });
    function hex(p) {
      ctx.beginPath();
      for (var k = 0; k < 6; k++) { var an = p.a + k * Math.PI / 3; ctx.lineTo(p.x + p.r * Math.cos(an), p.y + p.r * Math.sin(an)); }
      ctx.closePath(); ctx.globalAlpha = p.o;
      if (p.fill) { ctx.fillStyle = p.c; ctx.fill(); } else { ctx.strokeStyle = p.c; ctx.lineWidth = 1.5; ctx.stroke(); }
    }
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.a += p.va;
        if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
        hex(p);
      });
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- Contact form → opens the visitor's email app ---------- */
  var form = document.getElementById("contact-form");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    var subject = "Website enquiry from " + f.name.value;
    var bodyTxt = "Name: " + f.name.value + "\nEmail: " + f.email.value + "\nPhone: " + (f.phone.value || "-") + "\nService: " + (f.service.value || "-") + "\n\n" + f.message.value;
    window.location.href = "mailto:info@emenci.in?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyTxt);
    var note = document.getElementById("form-note");
    if (note) note.textContent = "Thank you! Your email app is opening — just press send.";
  });

  /* year */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* ---------- Smooth scroll (Lenis) + layered parallax hero (GSAP ScrollTrigger) ---------- */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = window.gsap && window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  // Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync
  if (!reduce && window.Lenis) {
    var lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    window.__lenis = lenis;
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    if (document.body.classList.contains("no-scroll")) {
      lenis.stop();
      document.addEventListener("emenci:ready", function () { lenis.start(); });
      setTimeout(function () { lenis.start(); }, 5000);
    }
    // in-page anchor links glide too
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      if (a.classList.contains("scroll-down")) return;
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href"); if (id.length < 2) return;
        var t = document.querySelector(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -80 });
      });
    });
  }

  var hero = document.querySelector(".px-hero");
  if (!hero || reduce || !hasGsap) return;
  var desktop = window.matchMedia("(min-width: 992px)");

  // 1) Mouse depth: every .px-m[data-depth] follows the cursor by its depth
  var movers = Array.prototype.slice.call(hero.querySelectorAll(".px-m[data-depth]")).map(function (el) {
    var d = parseFloat(el.getAttribute("data-depth")) || 10;
    return { d: d, x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3" }) };
  });
  hero.addEventListener("mousemove", function (e) {
    if (!desktop.matches) return;
    var r = hero.getBoundingClientRect();
    var nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    movers.forEach(function (m) { m.x(-nx * m.d); m.y(-ny * m.d * 0.6); });
  });
  hero.addEventListener("mouseleave", function () { movers.forEach(function (m) { m.x(0); m.y(0); }); });

  // 2) Intro: layers rise into place once the loader lifts (transform only, text stays visible)
  function intro() {
    gsap.from(".px-device", { yPercent: 18, duration: 1.6, ease: "expo.out" });
    gsap.from(".px-card", { y: 80, scale: 0.9, duration: 1.4, ease: "expo.out", stagger: 0.08, delay: 0.1 });
    gsap.from(".px-grid", { yPercent: 12, duration: 1.8, ease: "expo.out" });
  }
  if (document.getElementById("preloader")) document.addEventListener("emenci:ready", intro, { once: true }); else intro();

  // 3) Scroll: pin the hero and move each layer at its own speed (desktop)
  ScrollTrigger.matchMedia({
    "(min-width: 992px)": function () {
      var tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: hero, start: "top top", end: "+=110%", scrub: 0.6, pin: true, anticipatePin: 1 }
      });
      tl.to(".px-sky", { yPercent: 6, scale: 1.06 }, 0)
        .to(".px-far", { yPercent: 14, scale: 1.1 }, 0)
        .to(".px-grid", { yPercent: 22, scale: 1.15 }, 0)
        .to(".px-text", { yPercent: -28, autoAlpha: 0, scale: 0.94 }, 0)
        .to(".px-device", { yPercent: -26, scale: 1.12 }, 0)
        .to(".card-browser", { xPercent: -80, yPercent: -120, rotate: -8 }, 0)
        .to(".card-video", { xPercent: 80, yPercent: -150, rotate: 8 }, 0)
        .to(".card-palette", { xPercent: 70, yPercent: -180, rotate: 10, autoAlpha: 0 }, 0)
        .to(".card-stat", { xPercent: -90, yPercent: -200, autoAlpha: 0 }, 0)
        .to(".px-hero .scroll-down", { autoAlpha: 0, duration: 0.2 }, 0);
    },
    "(max-width: 991px)": function () {
      gsap.to(".px-text", { yPercent: -12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".px-device", { yPercent: -8, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    }
  });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();

