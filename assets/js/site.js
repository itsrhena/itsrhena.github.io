const navigation = document.querySelector("#mainNavigation");

if (navigation) {
  document.querySelectorAll('.navbar-nav a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      if (navigation.classList.contains("show")) {
        bootstrap.Collapse.getOrCreateInstance(navigation).hide();
      }
    });
  });
}

const sectionLinks = [...document.querySelectorAll('.site-nav .nav-link[href^="#"]')];
const pageSections = sectionLinks
  .map((link) => document.querySelector(link.hash))
  .filter(Boolean);

const updateActiveSection = () => {
  if (!pageSections.length) return;

  const headerHeight = document.querySelector(".site-header")?.offsetHeight ?? 0;
  const activeLine = window.scrollY + headerHeight + Math.min(180, window.innerHeight * 0.25);
  let activeSection = pageSections[0];

  for (const section of pageSections) {
    if (section.getBoundingClientRect().top + window.scrollY <= activeLine) {
      activeSection = section;
    } else {
      break;
    }
  }

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    activeSection = pageSections[pageSections.length - 1];
  }

  sectionLinks.forEach((link) => {
    if (link.hash === `#${activeSection.id}`) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

let scrollUpdateScheduled = false;
const scheduleScrollSpy = () => {
  if (!scrollUpdateScheduled) {
    scrollUpdateScheduled = true;
    window.requestAnimationFrame(() => {
      updateActiveSection();
      scrollUpdateScheduled = false;
    });
  }
};

if (pageSections.length) {
  window.addEventListener("scroll", scheduleScrollSpy, { passive: true });
  window.addEventListener("resize", scheduleScrollSpy);
  window.addEventListener("hashchange", scheduleScrollSpy);
  updateActiveSection();
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let parallaxReady = false;

const updateParallax = () => {
  const images = document.querySelectorAll("[data-parallax]");
  const viewportCenter = window.innerHeight / 2;

  images.forEach((image) => {
    const bounds = image.parentElement.getBoundingClientRect();
    const distance = (bounds.top + bounds.height / 2 - viewportCenter) * -0.035;
    const offset = Math.max(-18, Math.min(18, distance));
    image.style.setProperty("--parallax-offset", `${offset.toFixed(1)}px`);
  });
};

const setupParallax = () => {
  if (parallaxReady || reducedMotion || !document.querySelector("[data-parallax]")) return;
  parallaxReady = true;
  window.addEventListener("scroll", updateParallax, { passive: true });
  window.addEventListener("resize", updateParallax);
  updateParallax();
};

const loadPageFragments = async () => {
  const fragments = [...document.querySelectorAll("[data-fragment-src]")];
  if (!fragments.length) return;

  await Promise.all(fragments.map(async (section) => {
    try {
      const response = await fetch(section.dataset.fragmentSrc, { cache: "no-store" });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const markup = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "");
      section.innerHTML = markup;
      if (section.id === "contact" && !section.querySelector(".contact-location__value")) {
        const location = document.createElement("p");
        location.className = "contact-location__fallback";
        location.textContent = "Location: Batangas, Philippines";
        section.append(location);
      }
    } catch (error) {
      console.warn(`Could not load ${section.dataset.fragmentSrc}`, error);
      
    } finally {
      section.setAttribute("aria-busy", "false");
    }
  }));

  setupParallax();
  updateActiveSection();

  if (location.hash) {
    requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
  }
};

setupParallax();
loadPageFragments();

