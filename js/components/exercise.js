import { createExecutionPanel } from "./runner.js";

export function createExercise(exercise, lessonId, savedCode, onCodeChange, onResult) {
  const section = document.createElement("section");
  section.className = "exercise-card";
  section.setAttribute("aria-labelledby", `exercise-${exercise.id}`);

  const heading = document.createElement("h3");
  heading.id = `exercise-${exercise.id}`;
  heading.textContent = "Practice";
  const prompt = document.createElement("p");
  prompt.className = "exercise-prompt";
  prompt.textContent = exercise.prompt;

  const execution = createExecutionPanel({
    code: typeof savedCode === "string" ? savedCode : exercise.starter,
    editorId: `${lessonId}:${exercise.id}`,
    label: "Your Rust solution",
    crateType: "lib",
    tests: exercise.tests,
    onCodeChange,
    onResult
  });
  execution.querySelector(".run-button").textContent = "Run tests";

  const hintControls = document.createElement("div");
  hintControls.className = "exercise-reveal-controls";
  const hintButton = document.createElement("button");
  hintButton.className = "button button-secondary";
  hintButton.type = "button";
  hintButton.textContent = "Show a hint";
  const hint = document.createElement("p");
  hint.className = "exercise-hint";
  hint.hidden = true;
  let hintIndex = 0;
  hintButton.addEventListener("click", () => {
    if (hintIndex < exercise.hints.length) {
      hint.textContent = exercise.hints[hintIndex];
      hint.hidden = false;
      hintIndex += 1;
      hintButton.textContent = hintIndex < exercise.hints.length ? "Show another hint" : "All hints shown";
      hintButton.disabled = hintIndex >= exercise.hints.length;
    }
  });

  const solutionButton = document.createElement("button");
  solutionButton.className = "button button-secondary";
  solutionButton.type = "button";
  solutionButton.textContent = "Reveal solution";
  const solution = document.createElement("pre");
  solution.className = "exercise-solution";
  solution.textContent = exercise.solution;
  solution.hidden = true;
  solutionButton.setAttribute("aria-expanded", "false");
  solutionButton.addEventListener("click", () => {
    solution.hidden = !solution.hidden;
    solutionButton.setAttribute("aria-expanded", String(!solution.hidden));
    solutionButton.textContent = solution.hidden ? "Reveal solution" : "Hide solution";
  });

  hintControls.append(hintButton, solutionButton);
  section.append(heading, prompt, execution, hintControls, hint, solution);
  return section;
}
