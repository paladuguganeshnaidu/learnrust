import { createExercise } from "./components/exercise.js";
import { createExecutionPanel } from "./components/runner.js";
import { createQuiz } from "./components/quiz.js";
import { getLessonStatus } from "./store.js";
import { lessonRouteId } from "./lessons/index.js";

const allowedTextTags = new Set(["p", "strong", "em", "code", "ul", "ol", "li", "br"]);

function appendSafeNodes(source, target) {
  Array.from(source.childNodes).forEach((node) => {
    if (node.nodeType === 3) {
      target.append(document.createTextNode(node.textContent));
      return;
    }

    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (!allowedTextTags.has(tag)) {
      appendSafeNodes(node, target);
      return;
    }

    const element = document.createElement(tag);
    appendSafeNodes(node, element);
    target.append(element);
  });
}

function renderTextBlock(block) {
  if (typeof block.html !== "string") throw new Error("Text block is missing its HTML content.");
  const parsed = new DOMParser().parseFromString(block.html, "text/html");
  const section = document.createElement("section");
  section.className = "lesson-text";
  appendSafeNodes(parsed.body, section);
  return section;
}

function makeMemoryBox(label, value, className = "") {
  const box = document.createElement("div");
  box.className = `memory-box ${className}`.trim();
  const name = document.createElement("span");
  name.className = "memory-box-name";
  name.textContent = label;
  const content = document.createElement("span");
  content.className = "memory-box-value";
  content.textContent = value;
  box.append(name, content);
  return box;
}

function renderMemoryVisual(block) {
  if (block.kind !== "memory" || !Array.isArray(block.steps) || block.steps.length === 0) {
    throw new Error("Memory visual needs at least one step.");
  }

  const figure = document.createElement("figure");
  figure.className = "memory-visual";
  const caption = document.createElement("figcaption");
  caption.textContent = "Picture: follow the names on the stack and the owned data on the heap.";
  figure.append(caption);

  const code = document.createElement("pre");
  code.className = "visual-code";
  const codeElement = document.createElement("code");
  codeElement.textContent = block.code;
  code.append(codeElement);
  figure.append(code);

  const steps = document.createElement("div");
  steps.className = "memory-steps";
  block.steps.forEach((step, index) => {
    if (!Array.isArray(step.stack) || !Array.isArray(step.heap)) {
      throw new Error(`Memory step ${index + 1} is missing stack or heap data.`);
    }

    const stepCard = document.createElement("article");
    stepCard.className = "memory-step";
    const title = document.createElement("h3");
    title.textContent = `Step ${index + 1}`;
    const note = document.createElement("p");
    note.textContent = step.note;

    const lanes = document.createElement("div");
    lanes.className = "memory-lanes";
    const stack = document.createElement("section");
    stack.className = "memory-lane";
    const stackHeading = document.createElement("h4");
    stackHeading.textContent = "Stack";
    stack.append(stackHeading);
    step.stack.forEach((entry) => {
      const pointsTo = entry.moved ? "value moved" : `points to ${entry.points}`;
      stack.append(makeMemoryBox(entry.name, pointsTo, entry.moved ? "is-moved" : ""));
    });

    const arrow = document.createElement("span");
    arrow.className = "memory-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";

    const heap = document.createElement("section");
    heap.className = "memory-lane";
    const heapHeading = document.createElement("h4");
    heapHeading.textContent = "Heap";
    heap.append(heapHeading);
    step.heap.forEach((entry) => heap.append(makeMemoryBox(entry.id, entry.value, "is-heap")));
    lanes.append(stack, arrow, heap);
    stepCard.append(title, note, lanes);
    steps.append(stepCard);
  });
  figure.append(steps);
  return figure;
}

function renderBlock(block, lesson, state, handlers, updateStatus) {
  if (!block || typeof block.type !== "string") throw new Error("Block type is missing.");

  if (block.type === "text") return renderTextBlock(block);
  if (block.type === "visual") return renderMemoryVisual(block);

  if (block.type === "run" || block.type === "broken") {
    const section = document.createElement("section");
    section.className = block.type === "broken" ? "broken-example" : "lesson-run";
    if (block.type === "broken") {
      const heading = document.createElement("h3");
      heading.textContent = block.label || "Break it";
      const expected = document.createElement("p");
      expected.className = "expected-error";
      expected.textContent = `Expected compiler error: ${block.errorCode}`;
      const explanation = document.createElement("p");
      explanation.textContent = block.explain;
      section.append(heading, expected, explanation);
    } else {
      const heading = document.createElement("h3");
      heading.textContent = block.label || "Run it";
      section.append(heading);
    }

    const editorId = `${lessonRouteId(lesson.module, lesson)}:${block.id}`;
    const savedCode = state.editedCode[editorId];
    section.append(createExecutionPanel({
      code: typeof savedCode === "string" ? savedCode : block.code,
      editorId,
      label: block.type === "broken" ? "Broken Rust example" : "Editable Rust example",
      onCodeChange: handlers.onCodeChange
    }));
    return section;
  }

  if (block.type === "quiz") {
    const lessonId = lessonRouteId(lesson.module, lesson);
    return createQuiz(block, state.quizAnswers[lessonId], (answerIndex) => {
      handlers.onQuizAnswer(answerIndex);
      updateStatus();
    });
  }

  throw new Error(`Unsupported lesson block type: ${block.type}`);
}

function blockError(error, index) {
  console.error(`RustPath could not render lesson block ${index + 1}.`, error);
  const section = document.createElement("section");
  section.className = "lesson-block-error";
  section.setAttribute("role", "alert");
  const heading = document.createElement("h3");
  heading.textContent = "This lesson block could not be shown.";
  const detail = document.createElement("p");
  detail.textContent = error.message;
  section.append(heading, detail);
  return section;
}

function renderLessonNavigation(module, lesson) {
  const nav = document.createElement("nav");
  nav.className = "lesson-navigation";
  nav.setAttribute("aria-label", "Lesson navigation");

  const index = module.lessons.indexOf(lesson);
  const previous = document.createElement("a");
  previous.className = "button button-secondary";
  previous.href = index > 0
    ? `#/lesson/${lessonRouteId(module, module.lessons[index - 1])}`
    : "#/path";
  previous.textContent = index > 0
    ? `← ${module.lessons[index - 1].title}`
    : "← Module roadmap";

  const next = document.createElement("a");
  next.className = "button button-secondary";
  if (index < module.lessons.length - 1) {
    next.href = `#/lesson/${lessonRouteId(module, module.lessons[index + 1])}`;
    next.textContent = `${module.lessons[index + 1].title} →`;
  } else {
    next.href = "#/path";
    next.textContent = "Back to roadmap →";
  }

  nav.append(previous, next);
  return nav;
}

export function renderLessonPage(module, lesson, state, handlers) {
  const lessonId = lessonRouteId(module, lesson);
  const article = document.createElement("article");
  article.className = "lesson-page";

  const breadcrumb = document.createElement("nav");
  breadcrumb.className = "breadcrumbs";
  breadcrumb.setAttribute("aria-label", "Breadcrumb");
  const roadmapLink = document.createElement("a");
  roadmapLink.href = "#/path";
  roadmapLink.textContent = "Learning path";
  const separator = document.createElement("span");
  separator.setAttribute("aria-hidden", "true");
  separator.textContent = "/";
  const moduleName = document.createElement("span");
  moduleName.textContent = module.title;
  breadcrumb.append(roadmapLink, separator, moduleName);

  const header = document.createElement("header");
  header.className = "lesson-header";
  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = `Module ${module.id.slice(1)} · ${lesson.minutes} minute lesson`;
  const title = document.createElement("h1");
  title.textContent = lesson.title;
  const progress = document.createElement("p");
  progress.className = "lesson-progress";
  progress.setAttribute("role", "status");
  const updateStatus = () => {
    progress.textContent = `Progress: ${getLessonStatus(state, lessonId)}`;
  };
  updateStatus();
  header.append(eyebrow, title, progress);

  const why = document.createElement("section");
  why.className = "lesson-why";
  const whyTitle = document.createElement("h2");
  whyTitle.textContent = "Why this matters";
  const whyText = document.createElement("p");
  whyText.textContent = lesson.why;
  why.append(whyTitle, whyText);

  const content = document.createElement("div");
  content.className = "lesson-content";
  lesson.blocks.forEach((block, index) => {
    try {
      content.append(renderBlock(block, { ...lesson, module }, state, handlers, updateStatus));
    } catch (error) {
      content.append(blockError(error, index));
    }
  });

  lesson.exercises.forEach((exercise, index) => {
    try {
      const savedCode = state.editedCode[`${lessonId}:${exercise.id}`];
      content.append(createExercise(
        exercise,
        lessonId,
        savedCode,
        handlers.onCodeChange,
        (passed) => {
          handlers.onExerciseResult(passed);
          updateStatus();
        }
      ));
    } catch (error) {
      content.append(blockError(error, lesson.blocks.length + index));
    }
  });

  const recap = document.createElement("section");
  recap.className = "lesson-recap";
  const recapTitle = document.createElement("h2");
  recapTitle.textContent = "Recap";
  const recapList = document.createElement("ul");
  lesson.recap.forEach((point) => {
    const item = document.createElement("li");
    item.textContent = point;
    recapList.append(item);
  });
  recap.append(recapTitle, recapList);

  article.append(breadcrumb, header, why, content, recap, renderLessonNavigation(module, lesson));
  return article;
}
