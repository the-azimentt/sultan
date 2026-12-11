(() => {
  "use strict";

  const body = document.body;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* =======================================================
     Page loader
     ======================================================= */

  const revealPage = () => {
    body.classList.add("is-loaded");
  };

  // Reveal promptly; do not make visitors wait for every portfolio image.
  window.addEventListener("DOMContentLoaded", () => {
    window.setTimeout(revealPage, prefersReducedMotion ? 0 : 850);
  });

  // Safety fallback if another resource blocks DOM events.
  window.setTimeout(revealPage, 3000);

  /* =======================================================
     Header and mobile navigation
     ======================================================= */

  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const navigation = document.getElementById("site-nav");

  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const closeNavigation = () => {
    body.classList.remove("nav-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  };

  menuToggle.addEventListener("click", () => {
    const willOpen = !body.classList.contains("nav-open");

    body.classList.toggle("nav-open", willOpen);
    menuToggle.setAttribute("aria-expanded", String(willOpen));
    menuToggle.setAttribute(
      "aria-label",
      willOpen ? "Close navigation" : "Open navigation"
    );
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeNavigation);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 800) closeNavigation();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && body.classList.contains("nav-open")) {
      closeNavigation();
      menuToggle.focus();
    }
  });

  /* =======================================================
     Scroll reveal animations
     ======================================================= */

  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -45px 0px"
      }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  /* =======================================================
     Hero parallax
     ======================================================= */

  const parallaxImage = document.querySelector("[data-parallax]");
  let parallaxTicking = false;

  const updateParallax = () => {
    if (parallaxImage && !prefersReducedMotion) {
      const distance = Math.min(window.scrollY * 0.12, 120);
      parallaxImage.style.translate = `0 ${distance}px`;
    }

    parallaxTicking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!parallaxTicking) {
        window.requestAnimationFrame(updateParallax);
        parallaxTicking = true;
      }
    },
    { passive: true }
  );

  /* =======================================================
     Animated statistics
     ======================================================= */

  const counters = document.querySelectorAll("[data-count]");

  const animateCounter = (element) => {
    const target = Number(element.dataset.count);
    const duration = 1600;
    const startTime = performance.now();

    const update = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);

      element.textContent = Math.round(target * eased).toLocaleString();

      if (progress < 1) {
        window.requestAnimationFrame(update);
      }
    };

    window.requestAnimationFrame(update);
  };

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    counters.forEach((counter) => {
      counter.textContent = Number(counter.dataset.count).toLocaleString();
    });
  } else {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );

    counters.forEach((counter) => counterObserver.observe(counter));
  }

  /* =======================================================
     Portfolio filtering
     ======================================================= */

  const filterButtons = document.querySelectorAll("[data-filter]");
  const projects = document.querySelectorAll(".project-card");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach((filterButton) => {
        const isSelected = filterButton === button;

        filterButton.classList.toggle("is-active", isSelected);
        filterButton.setAttribute("aria-pressed", String(isSelected));
      });

      projects.forEach((project) => {
        const shouldShow =
          selectedFilter === "all" ||
          project.dataset.category === selectedFilter;

        project.hidden = !shouldShow;
        project.classList.remove("is-filtering-in");

        if (shouldShow) {
          project.classList.add("is-visible");

          // Restart the entry animation.
          void project.offsetWidth;
          project.classList.add("is-filtering-in");
        }
      });
    });
  });

  /* =======================================================
     Service accordion
     ======================================================= */

  const serviceItems = document.querySelectorAll(".service-item");

  serviceItems.forEach((item) => {
    const trigger = item.querySelector(".service-item__trigger");

    trigger.addEventListener("click", () => {
      const wasOpen = item.classList.contains("is-open");

      serviceItems.forEach((otherItem) => {
        otherItem.classList.remove("is-open");
        otherItem
          .querySelector(".service-item__trigger")
          .setAttribute("aria-expanded", "false");
      });

      if (!wasOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* =======================================================
     Video modal
     ======================================================= */

  const videoModal = document.getElementById("video-modal");
  const projectVideo = document.getElementById("project-video");
  const videoTitle = document.getElementById("video-modal-title");
  const videoMeta = document.getElementById("video-modal-meta");
  const closeVideoButton = videoModal.querySelector(".video-modal__close");
  const videoTriggers = document.querySelectorAll("[data-video]");

  let lastVideoTrigger = null;

  const openVideo = (trigger) => {
    lastVideoTrigger = trigger;

    videoTitle.textContent =
      trigger.dataset.videoTitle || "Dust & Frame — Selected Film";

    videoMeta.textContent = trigger.dataset.videoMeta || "";
    projectVideo.src = trigger.dataset.video;

    videoModal.showModal();
    body.classList.add("modal-open");

    const playAttempt = projectVideo.play();

    if (playAttempt !== undefined) {
      playAttempt.catch(() => {
        // Autoplay can be blocked; native controls remain available.
      });
    }
  };

  const closeVideo = () => {
    projectVideo.pause();
    videoModal.close();
  };

  videoTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => openVideo(trigger));
  });

  closeVideoButton.addEventListener("click", closeVideo);

  videoModal.addEventListener("click", (event) => {
    if (event.target === videoModal) closeVideo();
  });

  videoModal.addEventListener("close", () => {
    projectVideo.pause();
    projectVideo.removeAttribute("src");
    projectVideo.load();

    body.classList.remove("modal-open");

    if (lastVideoTrigger) {
      lastVideoTrigger.focus({ preventScroll: true });
    }
  });

  /* =======================================================
     Testimonial slider
     ======================================================= */

  const slides = [...document.querySelectorAll(".testimonial-slide")];
  const previousTestimonial = document.getElementById("testimonial-prev");
  const nextTestimonial = document.getElementById("testimonial-next");
  const currentTestimonial = document.getElementById("testimonial-current");

  let activeSlide = 0;
  let testimonialTimer;

  const showSlide = (index) => {
    activeSlide = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeSlide;

      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    currentTestimonial.textContent = String(activeSlide + 1).padStart(2, "0");
  };

  const restartTestimonialTimer = () => {
    window.clearInterval(testimonialTimer);

    if (!prefersReducedMotion) {
      testimonialTimer = window.setInterval(() => {
        showSlide(activeSlide + 1);
      }, 8000);
    }
  };

  previousTestimonial.addEventListener("click", () => {
    showSlide(activeSlide - 1);
    restartTestimonialTimer();
  });

  nextTestimonial.addEventListener("click", () => {
    showSlide(activeSlide + 1);
    restartTestimonialTimer();
  });

  restartTestimonialTimer();

  /* =======================================================
     Project inquiry form
     Replace this mailto behavior with your backend or form
     provider when deploying to production.
     ======================================================= */

  const projectForm = document.getElementById("project-form");
  const formStatus = document.getElementById("form-status");

  projectForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!projectForm.checkValidity()) {
      projectForm.reportValidity();
      return;
    }

    const data = new FormData(projectForm);

    // Basic honeypot spam protection.
    if (data.get("website")) return;

    const subject = `Project inquiry — ${data.get("company") || data.get("name")}`;

    const message = [
      `Name: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      `Company / production: ${data.get("company") || "Not supplied"}`,
      `Service: ${data.get("service")}`,
      `Budget: ${data.get("budget")}`,
      "",
      "Project details:",
      data.get("message")
    ].join("\n");

    formStatus.textContent =
      "Your brief is ready. Opening your email application…";

    const mailto =
      "mailto:hello@dustandframe.studio" +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(message)}`;

    window.location.href = mailto;
  });

  /* =======================================================
     Local studio time and current year
     ======================================================= */

  const localTime = document.getElementById("local-time");

  const updateStudioTime = () => {
    try {
      localTime.textContent = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Chicago",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }).format(new Date());
    } catch (error) {
      localTime.textContent = "Studio";
    }
  };

  updateStudioTime();
  window.setInterval(updateStudioTime, 30000);

  document.getElementById("year").textContent = new Date().getFullYear();

  /* =======================================================
     Active navigation section
     ======================================================= */

  const navLinks = [...navigation.querySelectorAll("a")];
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navLinks.forEach((link) => {
            const isCurrent =
              link.getAttribute("href") === `#${entry.target.id}`;

            link.classList.toggle("is-active", isCurrent);

            if (isCurrent) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0
      }
    );

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* =======================================================
     Fine-pointer effects: custom cursor and magnetic buttons
     ======================================================= */

  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  if (finePointer && !prefersReducedMotion) {
    const cursor = document.querySelector(".cursor");
    let mouseX = -100;
    let mouseY = -100;
    let cursorX = -100;
    let cursorY = -100;

    document.addEventListener("mousemove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    });

    const renderCursor = () => {
      cursorX += (mouseX - cursorX) * 0.2;
      cursorY += (mouseY - cursorY) * 0.2;

      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;

      window.requestAnimationFrame(renderCursor);
    };

    renderCursor();

    document.querySelectorAll("[data-cursor='play']").forEach((element) => {
      element.addEventListener("mouseenter", () => {
        cursor.classList.add("is-play");
      });

      element.addEventListener("mouseleave", () => {
        cursor.classList.remove("is-play");
      });
    });

    document.addEventListener("mouseleave", () => {
      cursor.style.opacity = "0";
    });

    document.addEventListener("mouseenter", () => {
      cursor.style.opacity = "1";
    });

    document.querySelectorAll("[data-magnetic]").forEach((element) => {
      element.addEventListener("mousemove", (event) => {
        const bounds = element.getBoundingClientRect();
        const offsetX = event.clientX - bounds.left - bounds.width / 2;
        const offsetY = event.clientY - bounds.top - bounds.height / 2;

        element.style.transform =
          `translate(${offsetX * 0.12}px, ${offsetY * 0.12}px)`;
      });

      element.addEventListener("mouseleave", () => {
        element.style.transform = "";
      });
    });
  }
})();
