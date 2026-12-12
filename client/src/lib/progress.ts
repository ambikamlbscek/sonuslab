import { useSyncExternalStore } from "react";

/**
 * Progress lives in localStorage: which lessons exist, where the student is in
 * each one, and how the quick quizzes went. Nothing leaves the device.
 */

const STORAGE_KEY = "sonuslab.progress.v1";

export type LessonProgress = {
  id: string;
  topic: string;
  source: "library" | "notes" | "scaffold";
  /** Original topic or notes, so "resume" can rebuild the same lesson. */
  input: string;
  totalSteps: number;
  stepIndex: number;
  completedSteps: number;
  completed: boolean;
  quizAsked: number;
  quizStrong: number;
  updatedAt: number;
};

export type ProgressState = {
  version: 1;
  lessons: Record<string, LessonProgress>;
  lastLessonId: string | null;
  quizAsked: number;
  quizStrong: number;
};

const EMPTY: ProgressState = {
  version: 1,
  lessons: {},
  lastLessonId: null,
  quizAsked: 0,
  quizStrong: 0,
};

let state: ProgressState = load();
const listeners = new Set<() => void>();

function load(): ProgressState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (!parsed || typeof parsed !== "object" || !parsed.lessons) return EMPTY;
    return {
      version: 1,
      lessons: parsed.lessons,
      lastLessonId: parsed.lastLessonId ?? null,
      quizAsked: parsed.quizAsked ?? 0,
      quizStrong: parsed.quizStrong ?? 0,
    };
  } catch {
    return EMPTY;
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: progress simply is not saved */
  }
  listeners.forEach((listener) => listener());
}

function commit(next: ProgressState) {
  state = next;
  persist();
}

function updateLesson(id: string, updater: (lesson: LessonProgress) => LessonProgress) {
  const existing = state.lessons[id];
  if (!existing) return;
  commit({
    ...state,
    lessons: { ...state.lessons, [id]: { ...updater(existing), updatedAt: Date.now() } },
  });
}

export function startLesson(input: {
  id: string;
  topic: string;
  source: LessonProgress["source"];
  totalSteps: number;
  input?: string;
}): LessonProgress {
  const existing = state.lessons[input.id];
  const lesson: LessonProgress = existing ?? {
    id: input.id,
    topic: input.topic,
    source: input.source,
    input: input.input ?? input.topic,
    totalSteps: input.totalSteps,
    stepIndex: 0,
    completedSteps: 0,
    completed: false,
    quizAsked: 0,
    quizStrong: 0,
    updatedAt: Date.now(),
  };
  commit({
    ...state,
    lastLessonId: input.id,
    lessons: {
      ...state.lessons,
      [input.id]: {
        ...lesson,
        input: input.input ?? lesson.input ?? input.topic,
        totalSteps: input.totalSteps,
        updatedAt: Date.now(),
      },
    },
  });
  return lesson;
}

/** Record that the student has now heard step `index` (zero based). */
export function markStepHeard(id: string, index: number) {
  updateLesson(id, (lesson) => {
    const completedSteps = Math.max(lesson.completedSteps, Math.min(index + 1, lesson.totalSteps));
    return {
      ...lesson,
      stepIndex: index,
      completedSteps,
      completed: completedSteps >= lesson.totalSteps,
    };
  });
}

export function setStepIndex(id: string, index: number) {
  updateLesson(id, (lesson) => ({ ...lesson, stepIndex: Math.max(0, Math.min(index, lesson.totalSteps - 1)) }));
}

export function recordQuizResult(id: string | null, verdict: "strong" | "partial" | "miss") {
  const strong = verdict === "strong" ? 1 : 0;
  const lessons = { ...state.lessons };
  if (id && lessons[id]) {
    lessons[id] = {
      ...lessons[id],
      quizAsked: lessons[id].quizAsked + 1,
      quizStrong: lessons[id].quizStrong + strong,
      updatedAt: Date.now(),
    };
  }
  commit({
    ...state,
    lessons,
    quizAsked: state.quizAsked + 1,
    quizStrong: state.quizStrong + strong,
  });
}

export function getProgress(id: string): LessonProgress | undefined {
  return state.lessons[id];
}

export function resetAllProgress() {
  commit({ ...EMPTY, lessons: {} });
}

export function resetLesson(id: string) {
  const lesson = state.lessons[id];
  if (!lesson) return;
  commit({
    ...state,
    lessons: {
      ...state.lessons,
      [id]: { ...lesson, stepIndex: 0, completedSteps: 0, completed: false, updatedAt: Date.now() },
    },
  });
}

export function recentLessons(limit = 4): LessonProgress[] {
  return Object.values(state.lessons)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, limit);
}

export function progressSummary(): string {
  const lessons = Object.values(state.lessons);
  if (lessons.length === 0) return "No lessons saved yet. Start one from the home screen.";
  const finished = lessons.filter((lesson) => lesson.completed).length;
  const strong = state.quizStrong;
  const asked = state.quizAsked;
  const quizLine =
    asked === 0
      ? "You have not tried a quick quiz yet."
      : `${strong} of ${asked} quiz answers landed the main idea.`;
  return `${lessons.length} lessons saved, ${finished} finished. ${quizLine}`;
}

/* ------------------------------ React glue ------------------------------ */

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      state = load();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}
