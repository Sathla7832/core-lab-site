// Embedded lessons use the course page navigation.
(() => {
  const { body } = document;
  if (window.self === window.top && body.matches(".spectra, .thermal")) {
    const course = body.matches(".thermal") ? "materials-thermodynamics" : "core-level-spectroscopy";
    const nav = document.createElement("nav");
    nav.className = "lesson-nav";
    nav.setAttribute("aria-label", "課程導覽");
    nav.innerHTML = '<a href="index.html">CORE Lab</a><a href="course.html#' + course + '">← 返回課程</a>';
    body.prepend(nav);
  }
  const scrollRegions = document.querySelectorAll(".table-wrap, .formula-box, .f-math");
  const update = node => {
    if (node.scrollWidth > node.clientWidth + 2 && node.clientWidth) {
      node.tabIndex = 0;
      node.setAttribute("role", "region");
      node.setAttribute("aria-label", document.documentElement.lang === "vi" ? "Cuộn ngang để xem thêm" : "可左右捲動查看完整內容");
    } else if (node.hasAttribute("tabindex")) {
      node.removeAttribute("tabindex");
      node.removeAttribute("role");
      node.removeAttribute("aria-label");
    }
  };
  const observer = new ResizeObserver(entries => entries.forEach(entry => update(entry.target)));
  scrollRegions.forEach(node => observer.observe(node));
  document.fonts.ready.then(() => scrollRegions.forEach(update));
})();
