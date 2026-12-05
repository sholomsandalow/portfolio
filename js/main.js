document.addEventListener("DOMContentLoaded", () => {
  // 1. Navbar scroll background
  const header = document.getElementById("site-header");
  if (header && !header.classList.contains("solid-header")) {
    const updateScroll = () => {
      if (window.scrollY > 40) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
  }

  // 2. Mobile menu toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const iconOpen = document.getElementById("menu-icon-open");
  const iconClose = document.getElementById("menu-icon-close");

  if (menuBtn && mobileMenu) {
    const setMenuOpen = (isOpen) => {
      mobileMenu.classList.toggle("open", isOpen);
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      if (iconOpen && iconClose) {
        iconOpen.style.display = isOpen ? "none" : "block";
        iconClose.style.display = isOpen ? "block" : "none";
      }
    };

    menuBtn.addEventListener("click", () => {
      const isOpen = !mobileMenu.classList.contains("open");
      setMenuOpen(isOpen);
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });
  }

  // 3. Footer current year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 4. IntersectionObserver reveal animations
  const revealGroups = document.querySelectorAll("[data-reveal-group]");
  revealGroups.forEach((group) => {
    const threshold = parseFloat(group.getAttribute("data-threshold") || "0.1");
    const items = group.querySelectorAll("[data-reveal-item]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            items.forEach((item) => {
              const delay = item.getAttribute("data-delay");
              if (delay) {
                item.style.transitionDelay = `${delay}ms`;
              }
              item.classList.add("is-visible");
            });
            observer.disconnect();
          }
        });
      },
      { threshold }
    );
    observer.observe(group);
  });

  // Single reveal elements (like About grid)
  document.querySelectorAll("[data-reveal-single]").forEach((el) => {
    const threshold = parseFloat(el.getAttribute("data-threshold") || "0.15");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add("is-visible");
            observer.disconnect();
          }
        });
      },
      { threshold }
    );
    observer.observe(el);
  });

  // 5. Image Lightbox Modal
  let lightboxEl = null;
  let lightboxImg = null;

  const ensureLightbox = () => {
    if (lightboxEl) return;
    lightboxEl = document.createElement("div");
    lightboxEl.className = "lightbox-backdrop";
    lightboxEl.setAttribute("role", "dialog");
    lightboxEl.setAttribute("aria-modal", "true");

    const closeBtn = document.createElement("button");
    closeBtn.className = "lightbox-close";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML =
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

    lightboxImg = document.createElement("img");
    lightboxImg.className = "lightbox-img";
    lightboxImg.alt = "";

    lightboxImg.addEventListener("click", (e) => e.stopPropagation());
    closeBtn.addEventListener("click", closeLightbox);
    lightboxEl.addEventListener("click", closeLightbox);

    lightboxEl.appendChild(closeBtn);
    lightboxEl.appendChild(lightboxImg);
    document.body.appendChild(lightboxEl);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightboxEl.classList.contains("open")) {
        closeLightbox();
      }
    });
  };

  const openLightbox = (src, alt) => {
    ensureLightbox();
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightboxEl.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    if (!lightboxEl) return;
    lightboxEl.classList.remove("open");
    document.body.style.overflow = "";
  };

  // Clickable grid images
  document.querySelectorAll("[data-lightbox-item]").forEach((figure) => {
    figure.addEventListener("click", () => {
      const img = figure.querySelector("img");
      if (img) {
        openLightbox(img.getAttribute("src"), img.getAttribute("alt"));
      }
    });
  });

  // 6. Case Study Carousels
  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const slidesData = carousel.getAttribute("data-slides");
    if (!slidesData) return;
    const slides = JSON.parse(slidesData);
    if (!slides.length) return;

    let current = 0;
    let touchStartX = null;

    const viewport = carousel.querySelector("[data-carousel-viewport]");
    const imgEl = carousel.querySelector("[data-carousel-img]");
    const captionEl = carousel.querySelector("[data-carousel-caption]");
    const counterEl = carousel.querySelector("[data-carousel-counter]");
    const prevBtn = carousel.querySelector("[data-carousel-prev]");
    const nextBtn = carousel.querySelector("[data-carousel-next]");

    const renderSlide = () => {
      const slide = slides[current];
      if (imgEl) {
        imgEl.src = slide.src;
        imgEl.alt = slide.alt || "";
      }
      if (captionEl) {
        captionEl.textContent = slide.alt || "";
        captionEl.style.display = slide.alt ? "block" : "none";
      }
      if (counterEl) {
        counterEl.textContent = `${current + 1} / ${slides.length}`;
      }
    };

    const goPrev = () => {
      current = (current - 1 + slides.length) % slides.length;
      renderSlide();
    };

    const goNext = () => {
      current = (current + 1) % slides.length;
      renderSlide();
    };

    if (prevBtn) prevBtn.addEventListener("click", goPrev);
    if (nextBtn) nextBtn.addEventListener("click", goNext);

    if (viewport) {
      viewport.addEventListener("click", () => {
        const slide = slides[current];
        openLightbox(slide.src, slide.alt);
      });

      viewport.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.touches[0].clientX;
        },
        { passive: true }
      );

      viewport.addEventListener(
        "touchend",
        (e) => {
          if (touchStartX === null) return;
          const diff = touchStartX - e.changedTouches[0].clientX;
          if (Math.abs(diff) > 50) {
            if (diff > 0) goNext();
            else goPrev();
          }
          touchStartX = null;
        },
        { passive: true }
      );
    }

    renderSlide();
  });
});
