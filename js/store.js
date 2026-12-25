const STORAGE_KEY = "rustpath-state";

const initialState = {
  theme: "dark",
  currentLesson: null,
  lessonStatus: {},
  quizAnswers: {},
  editedCode: {},
  exercisePassed: {}
};

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function copyInitialState() {
  return {
    ...initialState,
    lessonStatus: {},
    quizAnswers: {},
    editedCode: {},
    exercisePassed: {}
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
      currentLesson: typeof parsed.currentLesson === "string" ? parsed.currentLesson : null,
      lessonStatus: isRecord(parsed.lessonStatus) ? parsed.lessonStatus : {},
      quizAnswers: isRecord(parsed.quizAnswers) ? parsed.quizAnswers : {},
      editedCode: isRecord(parsed.editedCode) ? parsed.editedCode : {},
      exercisePassed: isRecord(parsed.exercisePassed) ? parsed.exercisePassed : {}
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

function refreshLessonStatus(state, lessonId) {
  const quizAnswered = Number.isInteger(state.quizAnswers[lessonId]);
  const exercisePassed = state.exercisePassed[lessonId] === true;
  state.lessonStatus[lessonId] = quizAnswered && exercisePassed ? "complete" : "in progress";
  saveState(state);
}

export function markLessonVisited(state, lessonId) {
  state.currentLesson = lessonId;
  if (state.lessonStatus[lessonId] !== "complete") {
    state.lessonStatus[lessonId] = "in progress";
  }
  saveState(state);
}

export function saveQuizAnswer(state, lessonId, answerIndex) {
  state.quizAnswers[lessonId] = answerIndex;
  refreshLessonStatus(state, lessonId);
}

export function saveEditedCode(state, editorId, code) {
  state.editedCode[editorId] = code;
  saveState(state);
}

export function saveExerciseResult(state, lessonId, passed) {
  state.exercisePassed[lessonId] = passed;
  refreshLessonStatus(state, lessonId);
}

export function getLessonStatus(state, lessonId) {
  return state.lessonStatus[lessonId] || "not started";
}
