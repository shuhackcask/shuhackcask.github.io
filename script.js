"use strict";

const byId = (id) => document.getElementById(id);
const categories = {
  crawler: "数据采集",
  analysis: "数据分析",
  automation: "自动化",
  creative: "创意实验",
};
const projects = portfolio.projects;
const grid = byId("project-grid");
const filters = byId("filters");
const search = byId("project-search");
const dialog = byId("project-dialog");
const preview = byId("feature-preview");
let activeCategory = "all";
let visibleProjects = projects;
let featureIndex = 0;
let lastRandomProject;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function setTags(list, tags) {
  list.replaceChildren(...tags.map((tag) => element("li", "", tag)));
}

function projectMedia(project, lazy = false) {
  const media = element("span", "media");
  media.dataset.tone = project.accent;
  const img = document.createElement("img");
  img.src = project.bgImage;
  img.alt = lazy ? "" : `${project.title}封面`;
  img.decoding = "async";
  if (lazy) img.loading = "lazy";
  media.append(img);
  return media;
}

function openProject(project) {
  byId("detail-category").textContent = categories[project.category];
  byId("detail-title").textContent = project.title;
  byId("detail-description").textContent = project.description;
  byId("detail-media").replaceChildren(projectMedia(project));
  setTags(byId("detail-tags"), project.tags);

  const link = byId("detail-link");
  link.hidden = !project.link;
  byId("detail-preview-only").hidden = Boolean(project.link);
  if (project.link) link.href = project.link;
  else link.removeAttribute("href");

  dialog.showModal();
}

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

function makeCard(project) {
  const article = element("article", "project-card");
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  button.addEventListener("click", () => openProject(project));

  const copy = element("span", "card-copy");
  const arrow = element("span", "card-arrow", "↗");
  arrow.setAttribute("aria-hidden", "true");
  copy.append(
    element("span", "card-category", categories[project.category]),
    element("span", "card-title", project.title),
    arrow,
  );
  button.append(projectMedia(project, true), copy);
  article.append(button);
  return { project, article, keywords: [project.title, project.description, categories[project.category], ...project.tags].join(" ").toLowerCase() };
}

const cards = projects.map(makeCard);
grid.append(...cards.map(({ article }) => article));

function updateArchive() {
  const words = search.value.trim().toLowerCase().split(/\s+/);
  visibleProjects = [];

  for (const { project, article, keywords } of cards) {
    const matchesCategory = activeCategory === "all" || project.category === activeCategory;
    const matchesQuery = words.every((word) => keywords.includes(word));
    article.hidden = !(matchesCategory && matchesQuery);
    if (!article.hidden) visibleProjects.push(project);
  }

  for (const button of filters.children) {
    button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory));
  }

  const count = visibleProjects.length;
  byId("project-total").textContent = count === projects.length ? `${count} 项` : `${count} / ${projects.length} 项`;
  byId("result-count").textContent = `找到 ${count} 项作品`;
  byId("empty-state").hidden = count > 0;
}

for (const [category, label] of Object.entries({ all: "全部", ...categories })) {
  const button = element("button", "filter", label);
  button.type = "button";
  button.dataset.category = category;
  button.addEventListener("click", () => {
    activeCategory = category;
    updateArchive();
  });
  filters.append(button);
}

search.addEventListener("input", updateArchive);
byId("reset-search").addEventListener("click", () => {
  activeCategory = "all";
  search.value = "";
  updateArchive();
  search.focus();
});
updateArchive();

byId("random-project").addEventListener("click", () => {
  const pool = visibleProjects.length > 0 ? visibleProjects : projects;
  const choices = pool.length > 1 ? pool.filter((project) => project !== lastRandomProject) : pool;
  lastRandomProject = choices[Math.floor(Math.random() * choices.length)];
  openProject(lastRandomProject);
});

function renderFeature() {
  const feature = portfolio.featured[featureIndex];
  const project = projects.find(({ id }) => id === feature.projectId);
  preview.replaceChildren();
  if (feature.prices) {
    const chart = element("div", "chart");
    const labels = feature.prices.map((price, index) => `${index + 1} 月 ${price} 元`);
    const max = Math.ceil(Math.max(...feature.prices) / 1000) * 1000;
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", `${feature.chartLabel}，${labels.join("，")}`);
    feature.prices.forEach((price, index) => {
      const column = element("div", "chart-column");
      column.title = labels[index];
      const bar = element("span", "bar");
      bar.style.setProperty("--height", `${(price / max) * 100}%`);
      const track = element("span", "bar-track");
      track.append(bar);
      column.append(track, element("span", "chart-month", `${index + 1}月`));
      chart.append(column);
    });
    const caption = document.createElement("figcaption");
    caption.append(
      element("span", "", feature.chartLabel),
      element("span", "", `最高 ¥${Math.max(...feature.prices).toLocaleString("zh-CN")}`),
    );
    preview.append(chart, caption);
  } else {
    preview.append(projectMedia(project));
  }

  byId("feature-position").textContent = `${categories[project.category]}　${featureIndex + 1} / ${portfolio.featured.length}`;
  byId("feature-title").textContent = project.title;
  byId("feature-open").onclick = () => openProject(project);
}

function moveFeature(offset) {
  const count = portfolio.featured.length;
  featureIndex = (featureIndex + offset + count) % count;
  renderFeature();
}

byId("feature-prev").addEventListener("click", () => moveFeature(-1));
byId("feature-next").addEventListener("click", () => moveFeature(1));
renderFeature();

const themeButton = document.querySelector(".theme-toggle");
const themeKey = "data-workbench-theme";
let theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
try {
  const savedTheme = localStorage.getItem(themeKey);
  if (savedTheme === "light" || savedTheme === "dark") theme = savedTheme;
} catch {
  // 文件预览中禁用存储时，主题仍可在当次访问中切换。
}

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  const nextLabel = theme === "dark" ? "浅色" : "深色";
  byId("theme-label").textContent = nextLabel;
  themeButton.setAttribute("aria-label", `使用${nextLabel}主题`);
}
themeButton.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  applyTheme();
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // 当前页面依然应用已选择的主题。
  }
});
applyTheme();

byId("intro-summary").textContent = portfolio.summary;
byId("about-copy").textContent = portfolio.about;
setTags(byId("skills"), portfolio.skills);
const contact = byId("contact");
for (const [label, url] of Object.entries(portfolio.links)) {
  if (!url) continue;
  const link = element("a", "", label);
  link.href = url;
  contact.append(link);
}
if (contact.childElementCount) {
  contact.hidden = false;
  byId("contact-nav").hidden = false;
}
