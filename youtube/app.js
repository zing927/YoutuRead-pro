const list = document.querySelector("#article-list");

if (list) {
  const rows = Array.from(list.querySelectorAll("li"));
  const filters = Array.from(document.querySelectorAll("[data-topic]"));
  const search = document.querySelector("#search");
  const empty = document.querySelector("#empty-state");
  let topic = "all";

  const filterStories = () => {
    const keywords = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for (const row of rows) {
      const matchesTopic = topic === "all" || topic === row.dataset.category;
      const matchesSearch = keywords.every((word) => row.dataset.search.toLowerCase().includes(word));
      row.hidden = !(matchesTopic && matchesSearch);
    }
    empty.hidden = rows.some((row) => !row.hidden);
  };

  for (const button of filters) {
    button.addEventListener("click", () => {
      topic = button.dataset.topic;
      for (const filter of filters) filter.setAttribute("aria-pressed", String(filter === button));
      filterStories();
    });
  }

  search.addEventListener("input", filterStories);
}

const progress = document.querySelector(".reading-progress");

if (progress) {
  const prose = document.querySelector("#article-body");
  const sections = Array.from(document.querySelectorAll(".contents a")).map((link) => ({
    link,
    heading: document.getElementById(link.hash.slice(1)),
  }));
  let activeSection;
  const updateProgress = () => {
    const rect = prose.getBoundingClientRect();
    const range = Math.max(1, rect.height - innerHeight);
    const fraction = Math.min(1, Math.max(0, -rect.top / range));
    progress.style.width = `${fraction * 100}%`;

    let current;
    for (const section of sections) {
      if (section.heading.getBoundingClientRect().top > 80) break;
      current = section.link;
    }
    if (current !== activeSection) {
      activeSection?.removeAttribute("aria-current");
      current?.setAttribute("aria-current", "location");
      activeSection = current;
    }
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  window.addEventListener("load", updateProgress);
  updateProgress();

  const copy = document.querySelector("#copy-link");
  copy.addEventListener("click", async () => {
    const status = document.querySelector("#copy-status");
    const url = new URL(window.location.href);
    url.hash = "";
    try {
      await navigator.clipboard.writeText(url.href);
      copy.textContent = status.textContent = "链接已复制";
    } catch {
      copy.textContent = status.textContent = "请从地址栏复制";
    }
  });
}
