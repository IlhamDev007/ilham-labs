(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouchDevice = window.matchMedia("(hover: none)").matches;

  /* Equal-width marquee groups loop at steady pixels-per-second rates. */
  function initMarqueeSpeed(track, group, cssVar, pxPerSec) {
    if (!track || !group) return;
    function setWidth(width) {
      if (width > 0) {
        track.style.setProperty(cssVar, width / pxPerSec + "s");
      }
    }
    if ("ResizeObserver" in window) {
      new ResizeObserver(function (entries) {
        if (entries[0]) setWidth(entries[0].contentRect.width);
      }).observe(group);
    } else {
      var updateFallback = function () {
        requestAnimationFrame(function () {
          setWidth(group.offsetWidth);
        });
      };
      updateFallback();
      window.addEventListener("resize", updateFallback, { passive: true });
    }
    if (document.fonts) {
      document.fonts.ready.then(function () {
        requestAnimationFrame(function () {
          setWidth(group.offsetWidth);
        });
      });
    }
  }

  initMarqueeSpeed(
    document.querySelector(".marquee-track"),
    document.querySelector(".marquee-group"),
    "--marquee-duration",
    24
  );

  /* ---------- Projects manual horizontal carousel ---------- */
  var projectsCarousel = document.getElementById("projectsCarousel");
  var projectsTrack = document.getElementById("projectsTrack");
  var projectsPrev = document.getElementById("projectsPrev");
  var projectsNext = document.getElementById("projectsNext");

  if (projectsCarousel && projectsTrack) {
    var carouselStep = 0;
    var carouselMaxScroll = 0;
    var carouselTicking = false;

    function measureCarousel() {
      var firstCard = projectsTrack.querySelector(".project-card");
      var styles = getComputedStyle(projectsTrack);
      var gap = parseFloat(styles.columnGap || styles.gap) || 20;
      if (firstCard) {
        var cardWidth = firstCard.getBoundingClientRect().width;
        if (cardWidth > 0) carouselStep = cardWidth + gap;
      }
      carouselMaxScroll = Math.max(0, projectsCarousel.scrollWidth - projectsCarousel.clientWidth);
    }

    function syncCarouselButtons() {
      carouselTicking = false;
      var left = projectsCarousel.scrollLeft;
      if (projectsPrev) projectsPrev.disabled = left <= 2;
      if (projectsNext) projectsNext.disabled = carouselMaxScroll <= 2 || left >= carouselMaxScroll - 2;
    }

    function requestCarouselSync() {
      if (!carouselTicking) {
        carouselTicking = true;
        requestAnimationFrame(syncCarouselButtons);
      }
    }

    function handleCarouselResize() {
      var prevStep = carouselStep;
      var prevLeft = projectsCarousel.scrollLeft;
      measureCarousel();
      if (prevLeft > 2 && prevStep > 0 && carouselStep > 0) {
        var idx = Math.round(prevLeft / prevStep);
        projectsCarousel.scrollTo({
          left: Math.min(carouselMaxScroll, idx * carouselStep),
          behavior: "auto"
        });
      }
      requestCarouselSync();
    }

    function scrollProjects(dir) {
      measureCarousel();
      if (carouselStep <= 0) return;
      var current = projectsCarousel.scrollLeft;
      var currentIdx = Math.round(current / carouselStep);
      var target = (currentIdx + dir) * carouselStep;
      if (carouselMaxScroll - target < carouselStep * 0.25) target = carouselMaxScroll;
      if (target < carouselStep * 0.25) target = 0;
      target = Math.max(0, Math.min(carouselMaxScroll, target));
      projectsCarousel.scrollTo({
        left: target,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    }

    if (projectsPrev) {
      projectsPrev.addEventListener("click", function () { scrollProjects(-1); });
    }
    if (projectsNext) {
      projectsNext.addEventListener("click", function () { scrollProjects(1); });
    }

    projectsCarousel.addEventListener("scroll", requestCarouselSync, { passive: true });
    if ("ResizeObserver" in window) {
      new ResizeObserver(handleCarouselResize).observe(projectsCarousel);
    } else {
      window.addEventListener("resize", handleCarouselResize, { passive: true });
    }
    window.addEventListener("load", function () {
      measureCarousel();
      syncCarouselButtons();
    });

    requestAnimationFrame(function () {
      measureCarousel();
      syncCarouselButtons();
    });
  }

  /* ---------- Scroll progress + scroll-to-top (single passive rAF listener) ---------- */
  var scrollProgress = document.getElementById("scrollProgress");
  var scrollTopBtn = document.getElementById("scrollTop");
  var maxScroll = 0;
  var isScrollTopVisible = false;
  var scrollTicking = false;
  var hoverEpoch = 0;

  function measureMaxScroll() {
    maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function applyScrollUI() {
    scrollTicking = false;
    hoverEpoch++;
    var scrollTop = window.scrollY;
    if (scrollProgress) {
      var pct = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      scrollProgress.style.transform = "scaleX(" + pct + ")";
    }
    if (scrollTopBtn) {
      var shouldShow = scrollTop > 500;
      if (shouldShow !== isScrollTopVisible) {
        isScrollTopVisible = shouldShow;
        scrollTopBtn.classList.toggle("visible", shouldShow);
      }
    }
  }

  function onScrollOrResize() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(applyScrollUI);
    }
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(function () {
      measureMaxScroll();
      onScrollOrResize();
    }).observe(document.documentElement);
  } else {
    measureMaxScroll();
    window.addEventListener("resize", function () {
      measureMaxScroll();
      onScrollOrResize();
    }, { passive: true });
  }
  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  requestAnimationFrame(function () {
    measureMaxScroll();
    applyScrollUI();
  });

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (!isTouchDevice) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      var rect = null;
      var rectEpoch = -1;
      el.addEventListener("mouseenter", function () {
        rect = el.getBoundingClientRect();
        rectEpoch = hoverEpoch;
      });
      el.addEventListener("mousemove", function (e) {
        if (!rect || rectEpoch !== hoverEpoch) {
          rect = el.getBoundingClientRect();
          rectEpoch = hoverEpoch;
        }
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = "translate(" + x * 0.2 + "px," + y * 0.2 + "px)";
      });
      el.addEventListener("mouseleave", function () {
        rect = null;
        el.style.transform = "";
      });
    });
  }

  /* ---------- Starfield canvas (hero background, offscreen-paused) ---------- */
  var heroEl = document.querySelector(".hero");
  var isHeroVisible = true;
  var starAccentColor = "";

  function refreshStarAccent() {
    starAccentColor = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#34D399";
  }

  (function starfield() {
    var canvas = document.getElementById("starCanvas");
    if (!canvas || !heroEl) return;
    var ctx = canvas.getContext("2d");
    var stars = [];
    var heroW = 0;
    var heroH = 0;
    var rafId = null;

    function initStars(w, h) {
      var count = w < 720 ? 36 : 80;
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.4 + 0.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.006 + Math.random() * 0.01
        });
      }
    }

    function sizeCanvas(w, h) {
      if (w <= 0 || h <= 0) return;
      var widthChanged = Math.abs(w - heroW) > 2;
      heroW = w;
      heroH = h;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!stars.length || widthChanged) {
        initStars(w, h);
      }
      if (reducedMotion) draw(0);
    }

    function draw(ts) {
      rafId = null;
      if (!heroW || !heroH) return;
      ctx.clearRect(0, 0, heroW, heroH);
      ctx.fillStyle = starAccentColor;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var twinkle = 0.35 + Math.sin((ts || 0) * s.speed + s.phase) * 0.35;
        ctx.globalAlpha = twinkle > 0.08 ? twinkle : 0.08;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reducedMotion && isHeroVisible && !document.hidden) {
        rafId = requestAnimationFrame(draw);
      }
    }

    function startLoop() {
      if (!reducedMotion && isHeroVisible && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(draw);
      }
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    refreshStarAccent();
    if ("ResizeObserver" in window) {
      new ResizeObserver(function (entries) {
        if (entries[0]) {
          var cr = entries[0].contentRect;
          sizeCanvas(cr.width, cr.height);
          startLoop();
        }
      }).observe(heroEl);
    } else {
      sizeCanvas(heroEl.clientWidth, heroEl.clientHeight);
      window.addEventListener("resize", function () {
        sizeCanvas(heroEl.clientWidth, heroEl.clientHeight);
      }, { passive: true });
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        isHeroVisible = entries[0].isIntersecting;
        if (isHeroVisible) startLoop();
        else stopLoop();
      }, { threshold: 0.01 }).observe(heroEl);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop();
      else startLoop();
    });

    if (reducedMotion) draw(0);
    else startLoop();
  })();

  /* ---------- Theme toggle (defaults to dark) ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");
  var sunIcon = document.getElementById("sunIcon");
  var moonIcon = document.getElementById("moonIcon");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (sunIcon && moonIcon) {
      if (theme === "dark") {
        sunIcon.style.display = "none";
        moonIcon.style.display = "block";
      } else {
        sunIcon.style.display = "block";
        moonIcon.style.display = "none";
      }
    }
    refreshStarAccent();
    try { localStorage.setItem("ilham-theme", theme); } catch (e) {}
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem("ilham-theme"); } catch (e) {}
  applyTheme(savedTheme || "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = root.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* ---------- Image fallbacks ---------- */
  function attachImgFallback(img) {
    if (!img) return;
    if (img.complete && img.naturalWidth === 0) {
      img.classList.add("broken");
    } else {
      img.addEventListener("error", function () {
        img.classList.add("broken");
      });
    }
  }
  attachImgFallback(document.getElementById("heroPhoto"));
  document.querySelectorAll(".cover-img, .timeline-logo-img").forEach(attachImgFallback);

  /* ---------- Mobile nav ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");
  var mobileMQ = window.matchMedia("(max-width: 720px)");

  function syncNavA11y() {
    if (!navLinks || !navToggle) return;
    var isOpen = navLinks.classList.contains("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    if ("inert" in navLinks) {
      navLinks.inert = mobileMQ.matches && !isOpen;
    }
  }

  function closeMobileNav() {
    if (!navLinks) return;
    navLinks.classList.remove("open");
    syncNavA11y();
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      navLinks.classList.toggle("open");
      syncNavA11y();
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileNav);
    });

    document.addEventListener("click", function (e) {
      if (navLinks.classList.contains("open") &&
          !navLinks.contains(e.target) &&
          !navToggle.contains(e.target)) {
        closeMobileNav();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        closeMobileNav();
        navToggle.focus();
      }
    });

    if (mobileMQ.addEventListener) {
      mobileMQ.addEventListener("change", function () {
        if (!mobileMQ.matches) navLinks.classList.remove("open");
        syncNavA11y();
      });
    }
    syncNavA11y();
  }

  /* ---------- Scrollspy ---------- */
  var navLinkEls = document.querySelectorAll(".nav-link");
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id], .hero[id]"));

  var spyObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute("id");
          navLinkEls.forEach(function (link) {
            link.classList.toggle("active", link.dataset.section === id);
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );
  sections.forEach(function (s) { spyObserver.observe(s); });

  /* ---------- Staggered scroll reveal ---------- */
  var revealGroups = {};
  document.querySelectorAll(".reveal").forEach(function (el) {
    var parent = el.closest("section") || document.body;
    var key = parent.id || "default";
    if (!revealGroups[key]) revealGroups[key] = [];
    revealGroups[key].push(el);
  });

  if (reducedMotion) {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var parent = el.closest("section") || document.body;
            var group = revealGroups[parent.id || "default"] || [el];
            var index = group.indexOf(el);
            var delay = Math.max(0, index) * 90;
            setTimeout(function () { el.classList.add("is-visible"); }, delay);
            revealObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll(".reveal").forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Typewriter role rotation ---------- */
  var roles = ["Full-Stack Developer", "AI/ML Engineer", "Python Developer"];
  var typeEl = document.getElementById("typewriter");

  function typeLoop() {
    if (!typeEl) return;
    if (reducedMotion) {
      typeEl.textContent = roles[0];
      return;
    }
    var roleIndex = 0;

    function typeRole() {
      var word = roles[roleIndex];
      var charIndex = 0;
      var typing = setInterval(function () {
        if (!isHeroVisible || document.hidden) return;
        typeEl.textContent = word.slice(0, charIndex + 1);
        charIndex++;
        if (charIndex >= word.length) {
          clearInterval(typing);
          setTimeout(eraseRole, 1900);
        }
      }, 85);
    }

    function eraseRole() {
      var word = roles[roleIndex];
      var charIndex = word.length;
      var erasing = setInterval(function () {
        if (!isHeroVisible || document.hidden) return;
        typeEl.textContent = word.slice(0, charIndex - 1);
        charIndex--;
        if (charIndex <= 0) {
          clearInterval(erasing);
          roleIndex = (roleIndex + 1) % roles.length;
          setTimeout(typeRole, 450);
        }
      }, 45);
    }

    typeRole();
  }
  typeLoop();

  /* ---------- About dot-matrix spotlight ---------- */
  var aboutSpotlight = document.getElementById("aboutSpotlight");
  if (aboutSpotlight && !isTouchDevice && !reducedMotion) {
    var aboutRect = null;
    var aboutEpoch = -1;
    aboutSpotlight.addEventListener("mouseenter", function () {
      aboutRect = aboutSpotlight.getBoundingClientRect();
      aboutEpoch = hoverEpoch;
    });
    aboutSpotlight.addEventListener("mousemove", function (e) {
      if (!aboutRect || aboutEpoch !== hoverEpoch) {
        aboutRect = aboutSpotlight.getBoundingClientRect();
        aboutEpoch = hoverEpoch;
      }
      aboutSpotlight.style.setProperty("--mx", e.clientX - aboutRect.left + "px");
      aboutSpotlight.style.setProperty("--my", e.clientY - aboutRect.top + "px");
    });
    aboutSpotlight.addEventListener("mouseleave", function () {
      aboutRect = null;
      aboutSpotlight.style.removeProperty("--mx");
      aboutSpotlight.style.removeProperty("--my");
    });
  }

  /* ---------- Project card tilt + spotlight ---------- */
  if (!isTouchDevice) {
    document.querySelectorAll(".tilt-card").forEach(function (card) {
      var cardRect = null;
      var cardEpoch = -1;
      card.addEventListener("mouseenter", function () {
        cardRect = card.getBoundingClientRect();
        cardEpoch = hoverEpoch;
      });
      card.addEventListener("mousemove", function (e) {
        if (!cardRect || cardEpoch !== hoverEpoch) {
          cardRect = card.getBoundingClientRect();
          cardEpoch = hoverEpoch;
        }
        var x = e.clientX - cardRect.left;
        var y = e.clientY - cardRect.top;
        var midX = cardRect.width / 2;
        var midY = cardRect.height / 2;
        var rotateX = ((y - midY) / midY) * -2.5;
        var rotateY = ((x - midX) / midX) * 2.5;
        card.style.transform = "perspective(900px) rotateX(" + rotateX + "deg) rotateY(" + rotateY + "deg) translateY(-3px)";
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
      });
      card.addEventListener("mouseleave", function () {
        cardRect = null;
        card.style.transform = "";
      });
    });
  }

  /* ---------- Contact form (client-side demo) ---------- */
  var form = document.getElementById("contactForm");
  var formNote = document.getElementById("formNote");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (formNote) {
        formNote.textContent =
          "Thanks! This form is a front-end demo — connect it to Formspree, EmailJS, or your own endpoint to receive messages.";
      }
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Basic "view source" deterrents ---------- */
  document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  document.addEventListener("keydown", function (e) {
    var k = e.key ? e.key.toUpperCase() : "";
    if (k === "F12") e.preventDefault();
    if (e.ctrlKey && e.shiftKey && (k === "I" || k === "J" || k === "C")) e.preventDefault();
    if (e.ctrlKey && k === "U") e.preventDefault();
  });
})();
