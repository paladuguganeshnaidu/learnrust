export function createQuiz(block, savedAnswer, onAnswer) {
  const section = document.createElement("section");
  section.className = "quiz-card";
  section.setAttribute("aria-labelledby", `quiz-${block.id}`);

  const heading = document.createElement("h3");
  heading.id = `quiz-${block.id}`;
  heading.textContent = "Predict";
  const question = document.createElement("p");
  question.className = "quiz-question";
  question.textContent = block.question;
  const choices = document.createElement("div");
  choices.className = "quiz-options";
  const feedback = document.createElement("p");
  feedback.className = "quiz-feedback";
  feedback.setAttribute("aria-live", "polite");

  function showFeedback(index) {
    const correct = index === block.answer;
    feedback.classList.toggle("is-correct", correct);
    feedback.classList.toggle("is-incorrect", !correct);
    feedback.textContent = `${correct ? "Correct. " : "Not quite. "}${block.explain}`;
  }

  block.options.forEach((option, index) => {
    const label = document.createElement("label");
    label.className = "quiz-option";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = `quiz-${block.id}`;
    input.value = String(index);
    input.checked = savedAnswer === index;
    input.addEventListener("change", () => {
      onAnswer(index);
      showFeedback(index);
    });
    const text = document.createElement("span");
    text.textContent = option;
    label.append(input, text);
    choices.append(label);
  });

  if (Number.isInteger(savedAnswer)) showFeedback(savedAnswer);
  section.append(heading, question, choices, feedback);
  return section;
}
