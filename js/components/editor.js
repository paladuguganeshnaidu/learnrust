export function createEditor({ code, label, onChange, onRun }) {
  const wrapper = document.createElement("div");
  wrapper.className = "editor";

  const editorLabel = document.createElement("label");
  editorLabel.className = "editor-label";
  editorLabel.textContent = label;

  const textarea = document.createElement("textarea");
  textarea.className = "code-editor";
  textarea.value = code;
  textarea.rows = Math.max(6, Math.min(18, code.split("\n").length + 1));
  textarea.spellcheck = false;
  textarea.autocapitalize = "off";
  textarea.autocomplete = "off";
  textarea.setAttribute("aria-label", label);

  const controls = document.createElement("div");
  controls.className = "editor-controls";
  const runButton = document.createElement("button");
  runButton.className = "button button-primary run-button";
  runButton.type = "button";
  runButton.textContent = "Run";
  runButton.addEventListener("click", onRun);
  controls.append(runButton);

  textarea.addEventListener("input", () => onChange(textarea.value));
  textarea.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      onRun();
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.setRangeText("    ", start, end, "end");
      onChange(textarea.value);
    }
  });

  wrapper.append(editorLabel, textarea, controls);
  return { element: wrapper, textarea, runButton };
}
