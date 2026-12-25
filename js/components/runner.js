import { createEditor } from "./editor.js";

const PLAYGROUND_ENDPOINT = "https://play.rust-lang.org/execute";
const REQUEST_TIMEOUT_MS = 20000;

export async function executeRust(code, { crateType = "bin", tests = false } = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(PLAYGROUND_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        channel: "stable",
        mode: "debug",
        edition: "2024",
        crateType,
        tests,
        backtrace: false,
        code
      })
    });

    if (!response.ok) {
      return {
        kind: "unavailable",
        message: `Rust Playground returned HTTP ${response.status}.`
      };
    }

    const result = await response.json();
    if (typeof result.success !== "boolean") {
      return { kind: "unavailable", message: "Rust Playground returned an unexpected response." };
    }

    return {
      kind: result.success ? "success" : "compile-error",
      stdout: typeof result.stdout === "string" ? result.stdout : "",
      stderr: typeof result.stderr === "string" ? result.stderr : ""
    };
  } catch (error) {
    const timedOut = error.name === "AbortError";
    return {
      kind: "unavailable",
      message: timedOut
        ? "Rust Playground did not respond within 20 seconds."
        : `Rust Playground request failed: ${error.message}`
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

function playgroundUrl(code) {
  return `https://play.rust-lang.org/?version=stable&mode=debug&edition=2024&code=${encodeURIComponent(code)}`;
}

function makeOutputPanel() {
  const panel = document.createElement("section");
  panel.className = "run-result";
  panel.hidden = true;
  panel.setAttribute("aria-live", "polite");

  const heading = document.createElement("h4");
  heading.className = "run-result-title";
  const output = document.createElement("pre");
  output.className = "run-output";
  const playgroundLink = document.createElement("a");
  playgroundLink.className = "playground-link";
  playgroundLink.textContent = "Open in Rust Playground";
  playgroundLink.target = "_blank";
  playgroundLink.rel = "noopener noreferrer";

  panel.append(heading, output, playgroundLink);
  return { panel, heading, output, playgroundLink };
}

export function createExecutionPanel({
  code,
  editorId,
  label,
  crateType = "bin",
  tests = false,
  onCodeChange = () => {},
  onResult = () => {}
}) {
  const section = document.createElement("section");
  section.className = "execution-card";
  const { panel, heading, output, playgroundLink } = makeOutputPanel();
  let currentCode = code;
  let running = false;

  async function run() {
    if (running) return;
    running = true;
    editor.runButton.disabled = true;
    editor.runButton.textContent = "Running…";
    const status = document.createElement("p");
    status.className = "run-status";
    status.setAttribute("role", "status");
    status.textContent = "Sending code to the official Rust Playground…";
    section.insertBefore(status, panel);
    panel.hidden = true;

    const submittedCode = tests ? `${currentCode}\n${tests}` : currentCode;
    const result = await executeRust(submittedCode, { crateType, tests: Boolean(tests) });

    if (result.kind === "success") {
      panel.classList.remove("is-error");
      panel.classList.add("is-success");
      heading.textContent = tests ? "Tests passed" : "Run complete";
      output.textContent = result.stdout.trim() || "Completed successfully with no output.";
      playgroundLink.hidden = true;
      onResult(true);
    } else if (result.kind === "compile-error") {
      panel.classList.add("is-error");
      panel.classList.remove("is-success");
      heading.textContent = "Compiler reported an error";
      output.textContent = result.stderr || "The code did not compile, and the compiler returned no error text.";
      playgroundLink.hidden = true;
      onResult(false);
    } else {
      panel.classList.add("is-error");
      panel.classList.remove("is-success");
      heading.textContent = "Could not run code";
      output.textContent = result.message;
      playgroundLink.href = playgroundUrl(submittedCode);
      playgroundLink.hidden = false;
      onResult(false);
    }

    status.remove();
    panel.hidden = false;
    editor.runButton.disabled = false;
    editor.runButton.textContent = tests ? "Run tests" : "Run";
    running = false;
  }

  const editor = createEditor({
    code: currentCode,
    label,
    onChange(value) {
      currentCode = value;
      onCodeChange(editorId, value);
    },
    onRun: run
  });

  section.append(editor.element, panel);
  return section;
}
