const STORAGE_KEY = "rustpath-state";

const initialState = {
  theme: "dark",
  currentLesson: null,
  lessonStatus: {}
};

function copyInitialState() {
  return {
    ...initialState,
    lessonStatus: {}
  };
}

export function loadState() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return copyInitialState();

    const parsed = JSON.parse(saved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return copyInitialState();
    }

    return {
      ...copyInitialState(),
      ...parsed,
      theme: parsed.theme === "light" ? "light" : "dark",
      lessonStatus: parsed.lessonStatus && typeof parsed.lessonStatus === "object"
        ? parsed.lessonStatus
        : {}
    };
  } catch (error) {
    console.warn("RustPath could not read saved progress.", error);
    return copyInitialState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.warn("RustPath could not save progress.", error);
    return false;
  }
}
