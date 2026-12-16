document.addEventListener("DOMContentLoaded", () => {
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    const isEnglish = document.documentElement.lang === "en";
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;

      const formData = new FormData(contactForm);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const message = String(formData.get("message") || "").trim();
      const subject = encodeURIComponent(isEnglish ? "Contact from DaniDev's portfolio" : "Contacto desde el portfolio de DaniDev");
      const body = encodeURIComponent(isEnglish ? `Name: ${name}\nEmail: ${email}\n\n${message}` : `Nombre: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:danidevsdbk@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  setUpCarousels();

  const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!("IntersectionObserver" in window) || sections.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        if (link.getAttribute("href") === `#${entry.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-20% 0px -65% 0px" });

  sections.forEach((section) => observer.observe(section));
});

function setUpCarousels() {
  const english = document.documentElement.lang === "en";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canZoom = typeof HTMLDialogElement === "function";
  let lightbox;

  const enlarge = (slide) => {
    if (!lightbox) {
      lightbox = document.createElement("dialog");
      lightbox.className = "lightbox";
      lightbox.innerHTML = '<div class="lightbox-head"><p id="lightbox-title"></p><button class="lightbox-close" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div><div class="lightbox-view" tabindex="0"><img alt=""></div>';
      lightbox.setAttribute("aria-labelledby", "lightbox-title");
      lightbox.querySelector("button").setAttribute("aria-label", english ? "Close" : "Cerrar");
      lightbox.addEventListener("click", (event) => {
        if (!event.target.closest("img, p")) lightbox.close();
      });
      lightbox.addEventListener("close", () => { document.documentElement.style.overflow = ""; });
      document.body.append(lightbox);
    }
    const image = lightbox.querySelector("img");
    image.src = slide.querySelector("a").href;
    image.alt = slide.querySelector("a").getAttribute("aria-label").replace(/^[^:]+: /, "");
    lightbox.querySelector("p").textContent = slide.querySelector("strong").textContent;
    document.documentElement.style.overflow = "hidden";
    lightbox.showModal();
    lightbox.querySelector(".lightbox-view").scrollTo(0, 0);
  };

  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const slides = [...carousel.querySelectorAll(".carousel-slide")];
    const tabs = [...carousel.querySelectorAll("[data-go]")];
    const arrows = [...carousel.querySelectorAll("[data-step]")];
    let current = 0;
    let frame = 0;

    const offset = (slide) => slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
    const show = (index) => {
      current = index;
      slides.forEach((slide, i) => {
        slide.classList.toggle("is-active", i === index);
        slide.querySelector("a").tabIndex = i === index ? 0 : -1;
      });
      tabs.forEach((tab, i) => (i === index ? tab.setAttribute("aria-current", "true") : tab.removeAttribute("aria-current")));
      arrows.forEach((arrow) => { arrow.disabled = !slides[index + Number(arrow.dataset.step)]; });
    };
    const go = (index, instant = false) => {
      const slide = slides[index];
      if (slide) track.scrollTo({ left: offset(slide), behavior: instant || calm.matches ? "instant" : "smooth" });
    };

    track.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const distances = slides.map((slide) => Math.abs(offset(slide) - track.scrollLeft));
        const nearest = distances.indexOf(Math.min(...distances));
        if (nearest !== current) show(nearest);
      });
    }, { passive: true });
    track.addEventListener("keydown", (event) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!step) return;
      event.preventDefault();
      go(current + step);
    });
    tabs.forEach((tab, i) => tab.addEventListener("click", () => go(i)));
    arrows.forEach((arrow) => arrow.addEventListener("click", () => go(current + Number(arrow.dataset.step))));
    slides.forEach((slide, i) => slide.querySelector("a").addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (i !== current) {
        event.preventDefault();
        go(i);
      } else if (canZoom) {
        event.preventDefault();
        enlarge(slide);
      }
    }));
    window.addEventListener("resize", () => go(current, true));

    carousel.classList.add("is-ready");
    carousel.querySelector(".carousel-bar").hidden = false;
    show(0);
  });
}
