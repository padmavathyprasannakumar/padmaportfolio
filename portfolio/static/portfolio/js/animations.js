/* =========================================================
   PadmaFolio – animations & interactive effects
   ========================================================= */
(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var canHover = window.matchMedia("(hover: hover)").matches;

    document.documentElement.classList.add("anim-ready");

    /* ---------- 1. Scroll progress bar + navbar shadow + back-to-top ---------- */
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.appendChild(bar);

    var topBtn = document.createElement("button");
    topBtn.className = "back-to-top";
    topBtn.type = "button";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.textContent = "↑";
    document.body.appendChild(topBtn);
    topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });

    var navbar = document.querySelector(".navbar");
    var ticking = false;

    function onScroll() {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var progress = max > 0 ? window.scrollY / max : 0;
        bar.style.transform = "scaleX(" + progress + ")";
        if (navbar) navbar.classList.toggle("is-scrolled", window.scrollY > 20);
        topBtn.classList.toggle("show", window.scrollY > 500);
        ticking = false;
    }

    window.addEventListener("scroll", function () {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    /* ---------- 2. Scroll reveal ---------- */
    var groups = [
        [".section-heading, .projects-heading", ""],
        [".project-card", ""],
        [".about-image", "reveal-left"],
        [".about-text", "reveal-right"],
        [".about-content-card, .skill-card, .info-box", ""],
        [".timeline-card", "reveal-left"],
        [".contact-form-box", "reveal-right"],
        [".detail-image-card", "reveal-zoom"]
    ];

    var revealEls = [];
    groups.forEach(function (group) {
        document.querySelectorAll(group[0]).forEach(function (el) {
            el.classList.add("reveal");
            if (group[1]) el.classList.add(group[1]);
            revealEls.push(el);
        });
    });

    document.querySelectorAll(".project-grid, .skill-card-grid, .about-content-grid").forEach(function (grid) {
        Array.prototype.forEach.call(grid.children, function (child, i) {
            child.style.setProperty("--reveal-delay", (i % 3) * 0.12 + "s");
        });
    });

    if ("IntersectionObserver" in window && !reduceMotion) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
        revealEls.forEach(function (el) { io.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    }

    /* ---------- 3. Typing effect on the job title ---------- */
    var title = document.querySelector(".hero-text h2");
    if (title && !reduceMotion) {
        var full = title.textContent.trim();
        title.textContent = "";
        title.classList.add("typing-caret");
        var i = 0;
        setTimeout(function type() {
            title.textContent = full.slice(0, ++i);
            if (i < full.length) setTimeout(type, 55);
        }, 900);
    }

    /* ---------- 4. 3D tilt + glare on project cards ---------- */
    if (canHover && !reduceMotion) {
        document.querySelectorAll(".project-card").forEach(function (card) {
            card.addEventListener("mousemove", function (e) {
                var r = card.getBoundingClientRect();
                var x = (e.clientX - r.left) / r.width;
                var y = (e.clientY - r.top) / r.height;
                card.classList.add("is-tilting");
                card.style.transform =
                    "perspective(900px) rotateX(" + ((0.5 - y) * 10) + "deg) rotateY(" + ((x - 0.5) * 12) + "deg) translateY(-8px)";
                card.style.setProperty("--glare-x", x * 100 + "%");
                card.style.setProperty("--glare-y", y * 100 + "%");
            });
            card.addEventListener("mouseleave", function () {
                card.classList.remove("is-tilting");
                card.style.transform = "";
            });
        });
    }

    /* ---------- 5. Click ripple on buttons ---------- */
    document.addEventListener("click", function (e) {
        var btn = e.target.closest(".main-btn, .outline-btn");
        if (!btn || reduceMotion) return;
        var r = btn.getBoundingClientRect();
        var size = Math.max(r.width, r.height);
        var ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.width = ripple.style.height = size + "px";
        ripple.style.left = e.clientX - r.left - size / 2 + "px";
        ripple.style.top = e.clientY - r.top - size / 2 + "px";
        btn.appendChild(ripple);
        setTimeout(function () { ripple.remove(); }, 650);
    });

    /* ---------- 6. Wake sleeping Render backends ---------- */
    function wake(url) {
        fetch(url, { mode: "no-cors", cache: "no-store" }).catch(function () {});
    }

    var woken = {};
    var liveLinks = document.querySelectorAll(".js-live-link[data-backend]");

    window.addEventListener("load", function () {
        liveLinks.forEach(function (link) {
            var url = link.dataset.backend;
            if (!woken[url]) { woken[url] = true; wake(url); }
        });
    });

    liveLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            wake(link.dataset.backend);
            if (!link.dataset.originalText) link.dataset.originalText = link.textContent;
            link.textContent = "Waking server…";
            link.classList.add("is-waking");
            setTimeout(function () {
                link.textContent = link.dataset.originalText;
                link.classList.remove("is-waking");
            }, 5000);
        });
    });
})();
