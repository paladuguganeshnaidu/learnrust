import { loadState, saveState } from "./store.js";
import { renderRoute } from "./router.js";
import {
  createSidebar,
  moduleHref,
  modules
} from "./components/sidebar.js";
import {
  findLesson,
  lessonRouteId
} from "./lessons/index.js";
import {
  getLessonStatus,
  markLessonVisited,
  saveEditedCode,
  saveExerciseResult,
  saveQuizAnswer
} from "./store.js";
import { renderLessonPage } from "./render.js";

const state = loadState();
const sidebar = document.querySelector("#module-sidebar");
const menuButton = document.querySelector(".menu-toggle");
const backdrop = document.querySelector(".sidebar-backdrop");
const themeButton = document.querySelector(".theme-toggle");

sidebar.replaceChildren(createSidebar());

function updateTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  themeButton.querySelector(".theme-label").textContent = `${theme === "dark" ? "Light" : "Dark"} theme`;
  themeButton.querySelector(".theme-icon").textContent = theme === "dark" ? "☀" : "☾";
  saveState(state);
}

function setMenuOpen(open) {
  sidebar.classList.toggle("is-open", open);
  backdrop.classList.toggle("is-visible", open);
  backdrop.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close module menu" : "Open module menu");
}

function makeModuleCard(module, index) {
  const card = document.createElement("a");
  card.className = "module-card";
  card.href = moduleHref(module);

  const top = document.createElement("div");
  top.className = "module-card-top";

  const number = document.createElement("span");
  number.className = "module-card-number";
  number.textContent = `MODULE ${String(index + 1).padStart(2, "0")}`;

  const status = document.createElement("span");
  status.className = "module-status";
  status.textContent = module.id === "m04"
    ? getLessonStatus(state, "m04-move-and-copy")
    : "Not started";
  top.append(number, status);

  const title = document.createElement("h3");
  title.textContent = module.title;

  const summary = document.createElement("p");
  summary.textContent = module.summary;

  card.append(top, title, summary);
  return card;
}

function renderHome() {
  const fragment = document.createDocumentFragment();
  const hero = document.createElement("section");
  hero.className = "hero";
  hero.setAttribute("aria-labelledby", "home-title");

  const copy = document.createElement("div");
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "A calm path into Rust";

  const title = document.createElement("h1");
  title.id = "home-title";
  title.textContent = "Learn Rust, one clear step at a time.";

  const description = document.createElement("p");
  description.className = "hero-copy";
  description.textContent = "Build a strong foundation with short lessons, small experiments, and a friendly guide to how Rust works.";

  const actions = document.createElement("div");
  actions.className = "hero-actions";
  const start = document.createElement("a");
  start.className = "button button-primary";
  start.href = "#/path";
  start.textContent = "Start learning";
  const resume = document.createElement("a");
  resume.className = "button button-secondary";
  resume.href = state.currentLesson ? `#/lesson/${state.currentLesson}` : "#/path";
  resume.textContent = state.currentLesson ? "Continue learning" : "View the roadmap";
  actions.append(start, resume);
  copy.append(eyebrow, title, description, actions);

  const demo = document.createElement("section");
  demo.className = "demo-card";
  demo.setAttribute("aria-label", "A tiny Rust program and its value in memory");
  demo.innerHTML = '<p class="demo-label">From code to memory</p><div class="code-window"><div class="window-bar" aria-hidden="true"><span class="window-dot"></span><span class="window-dot"></span><span class="window-dot"></span></div><div class="demo-code" aria-label="Rust code example"><span class="code-line"><span class="line-number">1</span><span class="code-keyword">let</span> name = <span class="code-string">"Ferris"</span>;</span><span class="code-line"><span class="line-number">2</span><span class="code-keyword">let</span> wave = <span class="code-string">"hello"</span>;</span></div></div><p class="memory-caption"><span class="memory-pulse" aria-hidden="true"></span>Two names point to values your program can use.</p>';
  hero.append(copy, demo);
  fragment.append(hero);

  const section = document.createElement("section");
  section.setAttribute("aria-labelledby", "modules-title");
  const heading = document.createElement("div");
  heading.className = "section-heading";
  const titleWrap = document.createElement("div");
  const sectionTitle = document.createElement("h2");
  sectionTitle.id = "modules-title";
  sectionTitle.textContent = "The learning path";
  const sectionDescription = document.createElement("p");
  sectionDescription.textContent = "Twelve modules, from your first line to advanced ideas.";
  titleWrap.append(sectionTitle, sectionDescription);
  heading.append(titleWrap);

  const grid = document.createElement("div");
  grid.className = "module-grid";
  modules.forEach((module, index) => grid.append(makeModuleCard(module, index)));
  section.append(heading, grid);
  fragment.append(section);

  return fragment;
}

function renderRoadmap() {
  const fragment = document.createDocumentFragment();
  const header = document.createElement("header");
  header.className = "roadmap-header";
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Your learning path";
  const title = document.createElement("h1");
  title.textContent = "Rust, from the ground up.";
  const description = document.createElement("p");
  description.textContent = "Follow the modules in order or jump to a topic you want to explore. Each step builds on the ideas before it.";
  header.append(eyebrow, title, description);
  fragment.append(header);

  const list = document.createElement("div");
  list.className = "roadmap-list";
  list.setAttribute("aria-label", "Rust learning modules");
  modules.forEach((module, index) => {
    const card = document.createElement("a");
    card.className = "roadmap-card";
    card.href = moduleHref(module);
    const ring = document.createElement("span");
    ring.className = "progress-ring";
    const moduleStatus = module.id === "m04"
      ? getLessonStatus(state, "m04-move-and-copy")
      : "not started";
    ring.setAttribute("aria-label", `Module status: ${moduleStatus}`);
    ring.textContent = `${index + 1}`;
    const copy = document.createElement("span");
    copy.className = "roadmap-copy";
    const heading = document.createElement("h2");
    heading.textContent = `Module ${String(index + 1).padStart(2, "0")}: ${module.title}`;
    const summary = document.createElement("p");
    summary.textContent = module.summary;
    copy.append(heading, summary);
    const status = document.createElement("span");
    status.className = "empty-progress";
    status.textContent = moduleStatus;
    const arrow = document.createElement("span");
    arrow.className = "roadmap-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    card.append(ring, copy, status, arrow);
    list.append(card);
  });
  fragment.append(list);
  return fragment;
}

function renderNotFound(route) {
  const section = document.createElement("section");
  section.className = "not-found";
  const title = document.createElement("h1");
  title.textContent = "We couldn't find that page.";
  const description = document.createElement("p");
  description.textContent = `The address "${route.path}" does not match a page in RustPath.`;
  const home = document.createElement("a");
  home.className = "button button-primary";
  home.href = "#/";
  home.textContent = "Back to home";
  section.append(title, description, home);
  return section;
}

function navigate() {
  renderRoute({
    home: renderHome,
    path: renderRoadmap,
    lesson: renderLesson,
    "not-found": renderNotFound
  });
  setMenuOpen(false);
}

function renderLesson(route) {
  const found = findLesson(route.lessonId);
  if (!found) return renderNotFound(route);

  const { module, lesson } = found;
  const lessonId = lessonRouteId(module, lesson);
  markLessonVisited(state, lessonId);
  return renderLessonPage(module, lesson, state, {
    onQuizAnswer(answerIndex) {
      saveQuizAnswer(state, lessonId, answerIndex);
    },
    onCodeChange(editorId, code) {
      saveEditedCode(state, editorId, code);
    },
    onExerciseResult(passed) {
      saveExerciseResult(state, lessonId, passed);
    }
  });
}

updateTheme(state.theme);
navigate();

window.addEventListener("hashchange", navigate);
menuButton.addEventListener("click", () => setMenuOpen(!sidebar.classList.contains("is-open")));
backdrop.addEventListener("click", () => setMenuOpen(false));
sidebar.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});
themeButton.addEventListener("click", () => {
  updateTheme(state.theme === "dark" ? "light" : "dark");
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});
