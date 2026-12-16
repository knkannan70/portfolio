/* ==========================================================================
   script.js — Portfolio Interactions, Animations, 3D Coverflow & Lightbox
   ========================================================================== */

(function () {
    "use strict";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (supportsFinePointer && !prefersReducedMotion) {
        document.body.classList.add("has-pointer");
    }

    const padTwo = (n) => String(n).padStart(2, "0");

    /* ----------------------------------------------------------------------
       1. TYPED.JS INITIALIZATION (PRESERVED STRINGS)
       ---------------------------------------------------------------------- */
    function initTyping() {
        if (typeof Typed === "undefined") return;

        const strings = ["Software Developer", "Java Developer", "MCA Graduate", "BCA Graduate"];
        const options = {
            strings,
            typeSpeed: 80,
            backSpeed: 50,
            loop: true
        };

        if (document.querySelector(".typing")) {
            new Typed(".typing", options);
        }
        if (document.querySelector(".typing-2")) {
            new Typed(".typing-2", options);
        }
    }

    /* ----------------------------------------------------------------------
       2. NAVIGATION, ACTIVE SECTION INDICATOR & SCROLL PROGRESS
       ---------------------------------------------------------------------- */
    function initNavigation() {
        const navbar = document.getElementById("navbar");
        const navMenu = document.getElementById("navMenu");
        const menuBtn = document.getElementById("menuBtn");
        const navLinks = Array.from(document.querySelectorAll(".nav-link"));
        const navIndicator = document.getElementById("navIndicator");
        const scrollProgressBar = document.getElementById("scrollProgressBar");
        const scrollUpBtn = document.getElementById("scrollUpBtn");
        const sections = Array.from(document.querySelectorAll("main section[id]"));

        function positionIndicator(activeLink) {
            if (!navIndicator || !activeLink || window.innerWidth <= 991) return;
            const linkRect = activeLink.getBoundingClientRect();
            const menuRect = navMenu.getBoundingClientRect();
            navIndicator.style.left = `${linkRect.left - menuRect.left + 12}px`;
            navIndicator.style.width = `${Math.max(16, linkRect.width - 24)}px`;
            navIndicator.style.opacity = "1";
        }

        function updateScrollState() {
            const scrollY = window.scrollY || window.pageYOffset;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

            if (scrollProgressBar) {
                scrollProgressBar.style.width = `${progress}%`;
            }

            if (navbar) {
                navbar.classList.toggle("sticky", scrollY > 24);
            }

            if (scrollUpBtn) {
                const shouldShow = scrollY > 480;
                scrollUpBtn.classList.toggle("show", shouldShow);

                if (shouldShow && window.innerWidth <= 991) {
                    const btnStyle = getComputedStyle(scrollUpBtn);
                    const btnW = scrollUpBtn.offsetWidth || 38;
                    const btnH = scrollUpBtn.offsetHeight || 38;
                    const btnRight = window.innerWidth - (parseFloat(btnStyle.right) || 14);
                    const btnLeft = btnRight - btnW;
                    const btnBottom = window.innerHeight - (parseFloat(btnStyle.bottom) || 16);
                    const btnTop = btnBottom - btnH;
                    const targets = document.querySelectorAll(".project-btn, #submitBtn, footer a, .cert-preview-btn, .cert-view-btn, .cert-nav-btn");
                    let overlaps = false;
                    for (const el of targets) {
                        const r = el.getBoundingClientRect();
                        if (r.width === 0 || r.height === 0) continue;
                        if (!(btnRight < r.left - 8 || btnLeft > r.right + 8 || btnBottom < r.top - 8 || btnTop > r.bottom + 8)) {
                            overlaps = true;
                            break;
                        }
                    }
                    scrollUpBtn.classList.toggle("is-avoiding", overlaps);
                } else {
                    scrollUpBtn.classList.remove("is-avoiding");
                }
            }

            // Active section spy
            const probeY = scrollY + window.innerHeight * 0.35;
            let currentId = sections[0] ? sections[0].id : "home";
            for (const section of sections) {
                if (probeY >= section.offsetTop) {
                    currentId = section.id;
                }
            }

            if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 20 && sections.length) {
                currentId = sections[sections.length - 1].id;
            }

            let activeLink = null;
            for (const link of navLinks) {
                const isMatch = link.dataset.section === currentId;
                link.classList.toggle("active", isMatch);
                if (isMatch) activeLink = link;
            }

            positionIndicator(activeLink);
            updateTimelineProgress();
        }

        function setMenuOpen(open) {
            if (!navMenu || !menuBtn) return;
            navMenu.classList.toggle("active", open);
            menuBtn.classList.toggle("is-open", open);
            menuBtn.setAttribute("aria-expanded", String(open));
        }

        if (menuBtn) {
            menuBtn.addEventListener("click", () => {
                const isOpen = navMenu.classList.contains("active");
                setMenuOpen(!isOpen);
            });
        }

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                setMenuOpen(false);
            });
        });

        document.addEventListener("click", (e) => {
            if (!navMenu || !menuBtn) return;
            if (navMenu.classList.contains("active") && !navMenu.contains(e.target) && !menuBtn.contains(e.target)) {
                setMenuOpen(false);
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && navMenu && navMenu.classList.contains("active")) {
                setMenuOpen(false);
                menuBtn.focus();
            }
        });

        if (scrollUpBtn) {
            scrollUpBtn.addEventListener("click", () => {
                window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
            });
        }

        let ticking = false;
        window.addEventListener("scroll", () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    updateScrollState();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });

        window.addEventListener("resize", () => {
            const activeLink = navMenu ? navMenu.querySelector(".nav-link.active") : null;
            positionIndicator(activeLink);
            if (window.innerWidth > 991) {
                setMenuOpen(false);
            }
        });

        updateScrollState();
    }

    function updateTimelineProgress() {
        const timeline = document.getElementById("educationTimeline");
        const progressEl = document.getElementById("timelineProgress");
        if (!timeline || !progressEl) return;

        const rect = timeline.getBoundingClientRect();
        const triggerPoint = window.innerHeight * 0.65;
        const rawProgress = (triggerPoint - rect.top) / Math.max(1, rect.height);
        const clamped = Math.max(0, Math.min(1, rawProgress));
        progressEl.style.height = `${(clamped * 100).toFixed(1)}%`;
    }

    /* ----------------------------------------------------------------------
       3. DESKTOP POINTER EFFECTS (SPOTLIGHT, PARALLAX, 3D TILT, MAGNETIC)
       ---------------------------------------------------------------------- */
    function initPointerEffects() {
        if (!supportsFinePointer || prefersReducedMotion) return;

        const pageSpotlight = document.getElementById("mouseSpotlight");
        const parallaxNodes = Array.from(document.querySelectorAll("[data-parallax]"));
        const homeSection = document.getElementById("home");

        window.addEventListener("mousemove", (e) => {
            if (pageSpotlight) {
                pageSpotlight.style.left = `${e.clientX}px`;
                pageSpotlight.style.top = `${e.clientY}px`;
            }

            if (homeSection && parallaxNodes.length) {
                const rect = homeSection.getBoundingClientRect();
                if (rect.bottom > 0) {
                    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
                    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
                    for (const node of parallaxNodes) {
                        const factor = parseFloat(node.dataset.parallax || "0.03");
                        const tx = nx * factor * 240;
                        const ty = ny * factor * 240;
                        node.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
                    }
                }
            }
        }, { passive: true });

        // Card-local radial spotlight
        document.querySelectorAll(".spotlight-card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
                card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
            });
        });

        // Subtle 3D tilt on skill, project & achievement cards
        document.querySelectorAll(".tilt-card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                const rotateY = x * 6;
                const rotateX = -y * 6;
                card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
            });

            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });
        });

        // Magnetic buttons
        document.querySelectorAll(".magnetic-btn").forEach((btn) => {
            btn.addEventListener("mousemove", (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
                const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
                btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            });

            btn.addEventListener("mouseleave", () => {
                btn.style.transform = "";
            });
        });
    }

    /* ----------------------------------------------------------------------
       4. SCROLL REVEAL & PROFICIENCY BARS ANIMATION
       ---------------------------------------------------------------------- */
    function initScrollReveals() {
        const revealItems = Array.from(document.querySelectorAll(".reveal-item"));
        const skillsSection = document.getElementById("skills");
        const progressBars = Array.from(document.querySelectorAll(".progress[data-percent]"));

        function fillBars() {
            progressBars.forEach((bar, i) => {
                const target = bar.dataset.percent || "0";
                setTimeout(() => {
                    bar.style.width = `${target}%`;
                }, prefersReducedMotion ? 0 : i * 90);
            });
        }

        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            revealItems.forEach((item) => item.classList.add("is-visible"));
            fillBars();
            return;
        }

        const itemObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const siblings = Array.from(entry.target.parentElement ? entry.target.parentElement.children : [])
                        .filter((el) => el.classList.contains("reveal-item"));
                    const localIndex = Math.max(0, siblings.indexOf(entry.target));
                    entry.target.style.transitionDelay = `${Math.min(localIndex * 70, 350)}ms`;
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

        revealItems.forEach((item) => itemObserver.observe(item));

        if (skillsSection && progressBars.length) {
            const barsObserver = new IntersectionObserver((entries, observer) => {
                if (entries.some((e) => e.isIntersecting)) {
                    fillBars();
                    observer.disconnect();
                }
            }, { threshold: 0.2 });
            barsObserver.observe(skillsSection);
        }
    }

    /* ----------------------------------------------------------------------
       5. 3D COVERFLOW CERTIFICATE GALLERY + FULLSCREEN LIGHTBOX MODAL
       ---------------------------------------------------------------------- */
    function initCertificatesGallery() {
        const wrapper = document.getElementById("certGalleryWrapper");
        const track = document.getElementById("certTrack");
        if (!wrapper || !track) return;

        const cards = Array.from(track.querySelectorAll(".cert-card"));
        const total = cards.length;
        if (total === 0) return;

        const counterCurrent = document.getElementById("certCounterCurrent");
        const counterTotal = document.getElementById("certCounterTotal");
        const prevBtn = document.getElementById("certPrevBtn");
        const nextBtn = document.getElementById("certNextBtn");
        const pagination = document.getElementById("certPagination");
        const autoplayBtn = document.getElementById("certAutoplayBtn");
        const autoplayLabel = document.getElementById("certAutoplayLabel");
        const modeCoverflowBtn = document.getElementById("certModeCoverflow");
        const modeGridBtn = document.getElementById("certModeGrid");

        // Lightbox elements
        const lightbox = document.getElementById("certLightbox");
        const lightboxBackdrop = document.getElementById("lightboxBackdrop");
        const lightboxDialog = document.getElementById("lightboxDialog");
        const lightboxImgWrap = document.getElementById("lightboxImgWrap");
        const lightboxImg = document.getElementById("lightboxImg");
        const lightboxTitle = document.getElementById("lightboxTitle");
        const lightboxIssuer = document.getElementById("lightboxIssuer");
        const lightboxCounter = document.getElementById("lightboxCounter");
        const lbCredentialLink = document.getElementById("lbCredentialLink");
        const lbPrevBtn = document.getElementById("lbPrevBtn");
        const lbNextBtn = document.getElementById("lbNextBtn");
        const lbCloseBtn = document.getElementById("lbCloseBtn");
        const lbZoomIn = document.getElementById("lbZoomIn");
        const lbZoomOut = document.getElementById("lbZoomOut");
        const lbZoomReset = document.getElementById("lbZoomReset");
        const lbZoomReadout = document.getElementById("lbZoomReadout");
        const lbFullscreen = document.getElementById("lbFullscreen");

        let activeIndex = 0;
        let viewMode = "coverflow"; // "coverflow" | "grid"
        let autoplayTimer = null;
        let isAutoplayOn = false;
        let isHoverPaused = false;
        let zoomLevel = 1;
        let lastFocusedBeforeModal = null;

        // Extract immutable certificate metadata from existing DOM cards
        const certData = cards.map((card) => {
            const img = card.querySelector(".cert-img-wrap img");
            const nameEl = card.querySelector(".cert-name");
            const issuerEl = card.querySelector(".cert-issuer");
            const linkEl = card.querySelector(".cert-view-btn");
            return {
                src: img ? img.getAttribute("src") : "",
                alt: img ? img.getAttribute("alt") : "",
                title: nameEl ? nameEl.textContent.trim() : "",
                issuer: issuerEl ? issuerEl.textContent.trim() : "",
                href: linkEl ? linkEl.getAttribute("href") : "#"
            };
        });

        if (counterTotal) {
            counterTotal.textContent = padTwo(total);
        }

        // Build pagination dots
        const dots = [];
        if (pagination) {
            pagination.innerHTML = "";
            for (let i = 0; i < total; i++) {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = "cert-dot";
                dot.setAttribute("role", "tab");
                dot.setAttribute("aria-label", `View certificate ${i + 1}: ${certData[i].title}`);
                dot.addEventListener("click", () => {
                    pauseAutoplayOnInteraction();
                    goTo(i);
                });
                pagination.appendChild(dot);
                dots.push(dot);
            }
        }

        function wrappedOffset(index) {
            let diff = index - activeIndex;
            if (diff > total / 2) diff -= total;
            if (diff < -total / 2) diff += total;
            return diff;
        }

        function renderCoverflow(dragDeltaPx = 0) {
            if (counterCurrent) {
                counterCurrent.textContent = padTwo(activeIndex + 1);
            }

            const vw = window.innerWidth;
            const isMobile = vw <= 768;

            // On mobile, show a compact 5-dot sliding window around activeIndex
            const windowSize = 5;
            let winStart = Math.max(0, activeIndex - Math.floor(windowSize / 2));
            let winEnd = winStart + windowSize;
            if (winEnd > total) {
                winEnd = total;
                winStart = Math.max(0, total - windowSize);
            }

            dots.forEach((dot, idx) => {
                const active = idx === activeIndex;
                dot.classList.toggle("active", active);
                dot.setAttribute("aria-selected", String(active));
                const inWindow = !isMobile || (idx >= winStart && idx < winEnd);
                dot.classList.toggle("is-dot-hidden", !inWindow);
            });

            if (viewMode !== "coverflow") return;

            if (isMobile) {
                cards.forEach((card, idx) => {
                    const isActive = idx === activeIndex;
                    card.classList.toggle("is-active", isActive);
                    card.setAttribute("aria-hidden", isActive ? "false" : "true");
                    card.style.display = isActive ? "" : "none";
                    card.style.zIndex = "";
                    card.style.opacity = isActive ? "1" : "";
                    card.style.pointerEvents = isActive ? "auto" : "";
                    card.style.filter = "";
                    card.style.transform = isActive && dragDeltaPx !== 0
                        ? `translate3d(${(dragDeltaPx * 0.45).toFixed(1)}px, 0, 0)`
                        : "";

                    if (Math.abs(wrappedOffset(idx)) <= 2) {
                        const lazyImg = card.querySelector('img[loading="lazy"]');
                        if (lazyImg) lazyImg.loading = "eager";
                    }
                });
                return;
            }

            const maxVisible = 3;
            const baseStepX = Math.min(vw * 0.24, 310);

            cards.forEach((card, idx) => {
                const offset = wrappedOffset(idx);
                const absOffset = Math.abs(offset);
                const isActive = offset === 0;

                card.style.display = "";
                card.classList.toggle("is-active", isActive);
                card.setAttribute("aria-hidden", absOffset > maxVisible ? "true" : "false");

                if (absOffset <= 4) {
                    const lazyImg = card.querySelector('img[loading="lazy"]');
                    if (lazyImg) lazyImg.loading = "eager";
                }

                if (absOffset > maxVisible) {
                    card.style.opacity = "0";
                    card.style.pointerEvents = "none";
                    card.style.zIndex = "0";
                    card.style.transform = `translate(-50%, -50%) translate3d(${offset > 0 ? 900 : -900}px, 0, -400px) scale(0.55)`;
                    return;
                }

                const direction = offset === 0 ? 0 : offset > 0 ? 1 : -1;
                const translateX = offset * baseStepX + dragDeltaPx * (isActive ? 0.85 : 0.45);
                const translateZ = -absOffset * 130;
                const rotateY = -direction * Math.min(34, 18 + absOffset * 8);
                const scale = Math.max(0.68, 1 - absOffset * 0.13);
                const opacity = isActive ? 1 : Math.max(0.28, 1 - absOffset * 0.26);

                card.style.zIndex = String(30 - absOffset * 5);
                card.style.opacity = String(opacity);
                card.style.pointerEvents = "auto";
                card.style.filter = isActive ? "brightness(1)" : `brightness(${Math.max(0.55, 1 - absOffset * 0.16)})`;
                card.style.transform = `translate(-50%, -50%) translate3d(${translateX.toFixed(1)}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale.toFixed(3)})`;
            });
        }

        function goTo(index) {
            activeIndex = ((index % total) + total) % total;
            renderCoverflow();
            if (lightbox && lightbox.classList.contains("is-open")) {
                updateLightboxContent();
            }
        }

        function next() {
            goTo(activeIndex + 1);
        }

        function prev() {
            goTo(activeIndex - 1);
        }

        function setViewMode(mode) {
            viewMode = mode;
            const isCoverflow = mode === "coverflow";
            wrapper.classList.toggle("is-coverflow", isCoverflow);
            wrapper.classList.toggle("is-grid", !isCoverflow);

            if (modeCoverflowBtn && modeGridBtn) {
                modeCoverflowBtn.classList.toggle("active", isCoverflow);
                modeCoverflowBtn.setAttribute("aria-pressed", String(isCoverflow));
                modeGridBtn.classList.toggle("active", !isCoverflow);
                modeGridBtn.setAttribute("aria-pressed", String(!isCoverflow));
            }

            const navRow = document.getElementById("certNavRow");
            if (navRow) {
                navRow.classList.toggle("is-hidden", !isCoverflow);
            }
            if (pagination) {
                pagination.classList.toggle("is-hidden", !isCoverflow);
            }

            if (!isCoverflow) {
                stopAutoplay();
                cards.forEach((card) => {
                    card.removeAttribute("aria-hidden");
                    card.style.display = "";
                    card.style.transform = "";
                    card.style.opacity = "";
                    card.style.filter = "";
                    card.style.zIndex = "";
                    card.style.pointerEvents = "";
                });
            } else {
                renderCoverflow();
            }
        }

        // Autoplay Management
        function updateAutoplayUI() {
            if (!autoplayBtn || !autoplayLabel) return;
            autoplayBtn.setAttribute("aria-pressed", String(isAutoplayOn));
            const icon = autoplayBtn.querySelector("i");
            if (icon) {
                icon.className = isAutoplayOn ? "fas fa-pause" : "fas fa-play";
            }
            autoplayLabel.textContent = isAutoplayOn ? "Pause" : "Autoplay";
        }

        function startAutoplay() {
            if (viewMode !== "coverflow") setViewMode("coverflow");
            isAutoplayOn = true;
            updateAutoplayUI();
            clearInterval(autoplayTimer);
            autoplayTimer = setInterval(() => {
                if (!isHoverPaused && !(lightbox && lightbox.classList.contains("is-open"))) {
                    next();
                }
            }, 3400);
        }

        function stopAutoplay() {
            isAutoplayOn = false;
            clearInterval(autoplayTimer);
            autoplayTimer = null;
            updateAutoplayUI();
        }

        function pauseAutoplayOnInteraction() {
            if (isAutoplayOn) {
                stopAutoplay();
            }
        }

        if (autoplayBtn) {
            autoplayBtn.addEventListener("click", () => {
                if (isAutoplayOn) {
                    stopAutoplay();
                } else {
                    startAutoplay();
                }
            });
        }

        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                pauseAutoplayOnInteraction();
                prev();
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                pauseAutoplayOnInteraction();
                next();
            });
        }

        if (modeCoverflowBtn) {
            modeCoverflowBtn.addEventListener("click", () => setViewMode("coverflow"));
        }

        if (modeGridBtn) {
            modeGridBtn.addEventListener("click", () => setViewMode("grid"));
        }

        wrapper.addEventListener("mouseenter", () => { isHoverPaused = true; });
        wrapper.addEventListener("mouseleave", () => { isHoverPaused = false; });

        // Keyboard navigation when focused inside gallery
        wrapper.addEventListener("keydown", (e) => {
            if (viewMode !== "coverflow") return;
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                pauseAutoplayOnInteraction();
                prev();
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                pauseAutoplayOnInteraction();
                next();
            }
        });

        // Mouse drag & touch swipe navigation in Coverflow
        let pointerStartX = 0;
        let pointerStartY = 0;
        let isDragging = false;
        let dragDeltaX = 0;
        let dragMoved = false;

        wrapper.addEventListener("dragstart", (e) => {
            if (viewMode === "coverflow") e.preventDefault();
        });

        wrapper.addEventListener("pointerdown", (e) => {
            if (viewMode !== "coverflow") return;
            if (e.target.closest("button, a")) return;
            isDragging = true;
            dragMoved = false;
            pointerStartX = e.clientX;
            pointerStartY = e.clientY;
            dragDeltaX = 0;
            wrapper.classList.add("is-dragging");
        });

        window.addEventListener("pointercancel", () => {
            if (!isDragging) return;
            isDragging = false;
            dragDeltaX = 0;
            wrapper.classList.remove("is-dragging");
            renderCoverflow(0);
        });

        window.addEventListener("pointermove", (e) => {
            if (!isDragging) return;
            const dx = e.clientX - pointerStartX;
            const dy = e.clientY - pointerStartY;
            if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
                dragMoved = true;
                dragDeltaX = dx;
                renderCoverflow(dragDeltaX);
            }
        });

        window.addEventListener("pointerup", () => {
            if (!isDragging) return;
            isDragging = false;
            wrapper.classList.remove("is-dragging");
            if (dragMoved) {
                if (dragDeltaX < -45) {
                    pauseAutoplayOnInteraction();
                    next();
                } else if (dragDeltaX > 45) {
                    pauseAutoplayOnInteraction();
                    prev();
                } else {
                    renderCoverflow(0);
                }
            }
            dragDeltaX = 0;
        });

        // Card click behavior:
        // - In Coverflow: side card brings to center; center card or Preview button opens Lightbox
        // - In Grid: card or Preview button opens Lightbox
        // - Clicking "View" <a> always opens credential link cleanly without triggering Lightbox
        cards.forEach((card, idx) => {
            const previewBtn = card.querySelector(".cert-preview-btn");
            const viewLink = card.querySelector(".cert-view-btn");

            if (viewLink) {
                viewLink.addEventListener("click", (e) => {
                    e.stopPropagation();
                });
            }

            if (previewBtn) {
                previewBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    pauseAutoplayOnInteraction();
                    openLightbox(idx, previewBtn);
                });
            }

            card.addEventListener("click", () => {
                if (dragMoved) return;
                pauseAutoplayOnInteraction();
                if (viewMode === "coverflow" && idx !== activeIndex) {
                    goTo(idx);
                } else {
                    openLightbox(idx, card);
                }
            });
        });

        // Lightbox Controls & Focus Management
        function applyZoom(newZoom) {
            zoomLevel = Math.max(0.5, Math.min(2.5, newZoom));
            if (lightboxImgWrap) {
                lightboxImgWrap.style.transform = `scale(${zoomLevel.toFixed(2)})`;
            }
            if (lbZoomReadout) {
                lbZoomReadout.textContent = `${Math.round(zoomLevel * 100)}%`;
            }
        }

        function updateLightboxContent() {
            const item = certData[activeIndex];
            if (!item) return;
            if (lightboxImg) {
                lightboxImg.src = item.src;
                lightboxImg.alt = item.alt || item.title;
            }
            if (lightboxTitle) lightboxTitle.textContent = item.title;
            if (lightboxIssuer) lightboxIssuer.textContent = item.issuer;
            if (lightboxCounter) lightboxCounter.textContent = `${padTwo(activeIndex + 1)} / ${padTwo(total)}`;
            if (lbCredentialLink) lbCredentialLink.href = item.href;
            applyZoom(1);
        }

        function openLightbox(index, triggerEl) {
            if (!lightbox) return;
            lastFocusedBeforeModal = triggerEl || document.activeElement;
            activeIndex = ((index % total) + total) % total;
            renderCoverflow();
            updateLightboxContent();

            lightbox.hidden = false;
            document.body.style.overflow = "hidden";
            requestAnimationFrame(() => {
                lightbox.classList.add("is-open");
                if (lbCloseBtn) lbCloseBtn.focus();
            });
        }

        function closeLightbox() {
            if (!lightbox || !lightbox.classList.contains("is-open")) return;
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
            }
            lightbox.classList.remove("is-open");
            document.body.style.overflow = "";
            setTimeout(() => {
                if (!lightbox.classList.contains("is-open")) {
                    lightbox.hidden = true;
                }
            }, 280);
            if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
                lastFocusedBeforeModal.focus();
            }
        }

        if (lbPrevBtn) lbPrevBtn.addEventListener("click", () => prev());
        if (lbNextBtn) lbNextBtn.addEventListener("click", () => next());
        if (lbCloseBtn) lbCloseBtn.addEventListener("click", closeLightbox);
        if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

        if (lbZoomIn) lbZoomIn.addEventListener("click", () => applyZoom(zoomLevel + 0.25));
        if (lbZoomOut) lbZoomOut.addEventListener("click", () => applyZoom(zoomLevel - 0.25));
        if (lbZoomReset) lbZoomReset.addEventListener("click", () => applyZoom(1));

        if (lightboxImg) {
            lightboxImg.addEventListener("dblclick", () => {
                applyZoom(zoomLevel > 1.1 ? 1 : 1.75);
            });
        }

        if (lbFullscreen && lightboxDialog) {
            lbFullscreen.addEventListener("click", () => {
                if (!document.fullscreenElement) {
                    lightboxDialog.requestFullscreen?.().catch(() => {});
                } else {
                    document.exitFullscreen?.().catch(() => {});
                }
            });

            document.addEventListener("fullscreenchange", () => {
                const icon = lbFullscreen.querySelector("i");
                if (icon) {
                    icon.className = document.fullscreenElement ? "fas fa-compress" : "fas fa-expand";
                }
            });
        }

        // Lightbox keyboard navigation, Escape & Focus Trap
        document.addEventListener("keydown", (e) => {
            if (!lightbox || !lightbox.classList.contains("is-open")) return;

            if (e.key === "Escape") {
                e.preventDefault();
                closeLightbox();
                return;
            }
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                prev();
                return;
            }
            if (e.key === "ArrowRight") {
                e.preventDefault();
                next();
                return;
            }
            if (e.key === "+" || e.key === "=") {
                e.preventDefault();
                applyZoom(zoomLevel + 0.25);
                return;
            }
            if (e.key === "-") {
                e.preventDefault();
                applyZoom(zoomLevel - 0.25);
                return;
            }

            if (e.key === "Tab" && lightboxDialog) {
                const focusables = Array.from(
                    lightboxDialog.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
                );
                if (!focusables.length) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });

        window.addEventListener("resize", () => {
            if (viewMode === "coverflow") {
                renderCoverflow();
            }
        });

        renderCoverflow();
    }

    /* ----------------------------------------------------------------------
       6. CONTACT INTERACTIONS (CLICKABLE ROWS, WEB3FORMS)
       ---------------------------------------------------------------------- */
    function initContact() {
        document.querySelectorAll(".clickable-row").forEach((row) => {
            const activate = () => {
                const href = row.dataset.href;
                const target = row.dataset.target || "_self";
                if (!href) return;
                if (target === "_blank") {
                    window.open(href, "_blank", "noopener,noreferrer");
                } else {
                    window.location.href = href;
                }
            };

            row.addEventListener("click", () => {
                activate();
            });

            row.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    activate();
                }
            });
        });

        // Web3Forms submission (preserved endpoint & behavior)
        const contactForm = document.getElementById("contactForm");
        const successMessage = document.getElementById("successMessage");
        const submitBtn = document.getElementById("submitBtn");

        if (contactForm) {
            contactForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const formData = new FormData(contactForm);

                if (submitBtn) {
                    submitBtn.disabled = true;
                }

                try {
                    const response = await fetch("https://api.web3forms.com/submit", {
                        method: "POST",
                        body: formData
                    });
                    const data = await response.json();
                    if (data.success) {
                        contactForm.style.display = "none";
                        if (successMessage) successMessage.style.display = "block";
                        setTimeout(() => {
                            if (successMessage) successMessage.style.display = "none";
                            contactForm.reset();
                            contactForm.style.display = "block";
                        }, 5000);
                    } else {
                        alert("Something went wrong! Please try again.");
                    }
                } catch (_) {
                    alert("Error submitting form!");
                } finally {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                    }
                }
            });
        }
    }

    /* ----------------------------------------------------------------------
       BOOTSTRAP
       ---------------------------------------------------------------------- */
    document.addEventListener("DOMContentLoaded", () => {
        initTyping();
        initNavigation();
        initPointerEffects();
        initScrollReveals();
        initCertificatesGallery();
        initContact();
    });
})();
