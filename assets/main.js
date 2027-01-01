const activityCarousel = document.querySelector("[data-activity-carousel]");
const activityStatus = document.querySelector("[data-activity-status]");
const activityControls = Array.from(document.querySelectorAll("[data-activity-scroll]"));

function activityStep() {
  if (!activityCarousel) return 0;
  const track = activityCarousel.querySelector(".activity-strip");
  const card = activityCarousel.querySelector(".activity-card");
  if (!track || !card) return 0;
  const gap = parseFloat(getComputedStyle(track).gap || "0");
  return card.getBoundingClientRect().width + gap;
}

function updateActivityControls() {
  if (!activityCarousel) return;
  const cards = activityCarousel.querySelectorAll(".activity-card");
  const step = activityStep();
  const index = step ? Math.min(cards.length, Math.max(1, Math.round(activityCarousel.scrollLeft / step) + 1)) : 1;
  const maxScroll = activityCarousel.scrollWidth - activityCarousel.clientWidth - 2;

  if (activityStatus && cards.length) {
    activityStatus.textContent = `${index} / ${cards.length}`;
  }

  activityControls.forEach((control) => {
    const direction = Number(control.dataset.activityScroll || 1);
    control.disabled = direction < 0 ? activityCarousel.scrollLeft <= 2 : activityCarousel.scrollLeft >= maxScroll;
  });
}

document.addEventListener("click", (event) => {
  const activityButton = event.target.closest("[data-activity-scroll]");
  if (activityButton) {
    const carousel = activityCarousel;
    const step = activityStep();
    if (carousel && step) {
      const direction = Number(activityButton.dataset.activityScroll || 1);
      carousel.scrollBy({ left: direction * step, behavior: "smooth" });
    }
    return;
  }

  if (document.querySelector(".nav-links.open") &&
      (!event.target.closest(".nav") || event.target.closest(".nav a"))) {
    closeNavigation();
    return;
  }
  const toggle = event.target.closest(".nav-toggle");
  if (!toggle) return;

  const nav = document.querySelector(".nav-links");
  if (!nav) return;

  const isOpen = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(isOpen));
  toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

function closeNavigation(restoreFocus = false) {
  const nav = document.querySelector(".nav-links.open");
  const toggle = document.querySelector(".nav-toggle");
  if (!nav || !toggle) return;
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");
  if (restoreFocus) toggle.focus();
}
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeNavigation(true);
});
document.addEventListener("focusin", event => {
  if (!event.target.closest(".nav")) closeNavigation();
});
window.matchMedia("(min-width: 1191px)").addEventListener("change", () => closeNavigation());

document.addEventListener("submit", (event) => {
  const form = event.target.closest(".contact-form[data-mailto]");
  if (!form) return;
  event.preventDefault();

  const formData = new FormData(form);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const recipient = form.dataset.mailto;
  const subject = "CORE Lab website inquiry";
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    "",
    message
  ].join("\n");

  window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

if (activityCarousel) {
  activityCarousel.addEventListener("scroll", updateActivityControls, { passive: true });
  activityCarousel.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const step = activityStep();
    if (!step) return;
    event.preventDefault();
    activityCarousel.scrollBy({ left: (event.key === "ArrowLeft" ? -1 : 1) * step, behavior: "smooth" });
  });
  window.addEventListener("resize", updateActivityControls);
  updateActivityControls();
}

const publicationTools = document.querySelector("[data-publication-tools]");
if (publicationTools) {
  const search = publicationTools.querySelector("[data-publication-search]");
  const area = publicationTools.querySelector("[data-publication-area]");
  const yearFilter = publicationTools.querySelector("[data-publication-year-filter]");
  const roleButtons = Array.from(publicationTools.querySelectorAll("[data-publication-role]"));
  const years = Array.from(document.querySelectorAll("[data-publication-year]"));
  if (area) {
    const requested = new URLSearchParams(location.search).get("area");
    area.value = Array.from(area.options).some(option => option.value === requested) ? requested : "";
  }
  if (yearFilter) yearFilter.value = "";

  const countLabel = publicationTools.querySelector("[data-result-count]");
  const reset = publicationTools.querySelector("[data-reset-filters]");
  const formatCount = n => {
    if (document.documentElement.lang === "ja") return n + " 件";
    if (document.documentElement.lang === "zh-Hant") return n + " 篇";
    return n + (n === 1 ? " article" : " articles");
  };
  const applyPublicationFilters = (keepExpanded = false) => {
    let matches = 0;
    const query = String(search?.value || "").trim().toLocaleLowerCase();
    const selectedArea = String(area?.value || "");
    const selectedYear = String(yearFilter?.value || "");
    const selectedRoles = roleButtons
      .filter((button) => button.getAttribute("aria-pressed") === "true")
      .map((button) => String(button.dataset.publicationRole || ""));
    const filtersActive = Boolean(query || selectedArea || selectedYear || selectedRoles.length);
    years.forEach((year) => {
      const items = Array.from(year.querySelectorAll(".pub-item"));
      const matchesYear = !selectedYear || year.dataset.publicationYear === selectedYear;
      let visibleYear = 0;
      items.forEach((item) => {
        const matchesText = !query || item.textContent.toLocaleLowerCase().includes(query);
        const matchesArea = !selectedArea || String(item.dataset.pubAreas || "").split("|").includes(selectedArea);
        const itemRoles = String(item.dataset.pubRoles || "").split("|").filter(Boolean);
        const matchesRole = !selectedRoles.length || selectedRoles.some((role) => itemRoles.includes(role));
        item.hidden = !(matchesYear && matchesText && matchesArea && matchesRole);
        if (!item.hidden) visibleYear += 1;
      });

      matches += visibleYear;
      year.hidden = visibleYear === 0;
      if (keepExpanded !== true) year.open = filtersActive ? visibleYear > 0 : year.dataset.defaultOpen === "true";
      const count = year.querySelector(".publication-year-count");
      if (count) count.textContent = formatCount(visibleYear);

      const divider = year.querySelector(".publication-divider");
      if (divider) {
        const before = Array.from(divider.parentElement.children).slice(0, Array.from(divider.parentElement.children).indexOf(divider)).some((node) => node.matches?.(".pub-item") && !node.hidden);
        const after = Array.from(divider.parentElement.children).slice(Array.from(divider.parentElement.children).indexOf(divider) + 1).some((node) => node.matches?.(".pub-item") && !node.hidden);
        divider.hidden = !(before && after);
      }
    });
    const noResults = {
      "zh-Hant": "找不到符合的論文，請更換關鍵字或清除篩選。",
      ja: "該当する論文がありません。キーワードを変更するか、条件をクリアしてください。",
      en: "No matches. Try another keyword or clear the filters."
    };
    countLabel.textContent = matches ? formatCount(matches) : noResults[document.documentElement.lang] || noResults.en;
    reset.disabled = !filtersActive;
  };

  const updateAreaLink = () => {
    const url = new URL(location.href);
    if (area.value) url.searchParams.set("area", area.value);
    else url.searchParams.delete("area");
    if (location.protocol !== "file:") history.replaceState(history.state, "", url);
  };
  reset.addEventListener("click", () => {
    search.value = area.value = yearFilter.value = "";
    roleButtons.forEach(button => button.setAttribute("aria-pressed", "false"));
    updateAreaLink();
    applyPublicationFilters();
    search.focus();
  });
  document.querySelector("#language-choice")?.addEventListener("change", () => applyPublicationFilters(true));
  area.addEventListener("change", updateAreaLink);
  search?.addEventListener("input", applyPublicationFilters);
  area?.addEventListener("change", applyPublicationFilters);
  yearFilter?.addEventListener("change", applyPublicationFilters);
  roleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") === "true" ? "false" : "true");
      applyPublicationFilters();
    });
  });
  applyPublicationFilters();
}

window.addEventListener("load", () => {
  window.setTimeout(() => {
    const visitorStats = document.querySelector("[data-visitor-stats]");
    if (!visitorStats) return;

    const values = Array.from(visitorStats.querySelectorAll("strong"));
    const hasLoadedValue = values.some((value) => value.textContent.trim() && value.textContent.trim() !== "--");
    if (!hasLoadedValue) {
      visitorStats.hidden = true;
    }
  }, 3500);
});
