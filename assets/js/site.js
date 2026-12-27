const navigation = document.querySelector("#mainNavigation");

navigation?.querySelectorAll('.navbar-nav a[href^="#"]').forEach((link) => {
  link.addEventListener("click", () => {
    if (navigation.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(navigation).hide();
    }
  });
});

const sectionLinks = [...document.querySelectorAll('.site-nav .nav-link[href^="#"]')];
const sections = sectionLinks
  .map((link) => document.querySelector(link.hash))
  .filter(Boolean);

const updateActiveSection = () => {
  if (!sections.length) return;

  const headerHeight = document.querySelector(".site-header")?.offsetHeight ?? 0;
  const activeLine = window.scrollY + headerHeight + Math.min(180, window.innerHeight * 0.25);
  let activeSection = sections[0];

  for (const section of sections) {
    if (section.getBoundingClientRect().top + window.scrollY > activeLine) break;
    activeSection = section;
  }

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    activeSection = sections[sections.length - 1];
  }

  sectionLinks.forEach((link) => {
    const isCurrent = link.hash === `#${activeSection.id}`;
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

let scrollUpdateScheduled = false;
const scheduleActiveSectionUpdate = () => {
  if (scrollUpdateScheduled) return;

  scrollUpdateScheduled = true;
  window.requestAnimationFrame(() => {
    updateActiveSection();
    scrollUpdateScheduled = false;
  });
};

if (sections.length) {
  window.addEventListener("scroll", scheduleActiveSectionUpdate, { passive: true });
  window.addEventListener("resize", scheduleActiveSectionUpdate);
  window.addEventListener("hashchange", scheduleActiveSectionUpdate);
  updateActiveSection();
}

const loadPageFragments = async () => {
  const fragments = [...document.querySelectorAll("[data-fragment-src]")];
  if (!fragments.length) return;

  await Promise.all(fragments.map(async (section) => {
    try {
      const response = await fetch(section.dataset.fragmentSrc, { cache: "no-store" });
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);

      const markup = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "");
      section.innerHTML = markup;
    } catch (error) {
      console.warn(`Could not load ${section.dataset.fragmentSrc}`, error);
    } finally {
      section.setAttribute("aria-busy", "false");
    }
  }));

  updateActiveSection();
  if (location.hash) {
    requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
  }
};

loadPageFragments();
