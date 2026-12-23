import { it, expect } from "vitest";
import { day, streak, curriculum } from "./data";
it("counts distinct study dates and allows today to be unfinished", () => {
  const rows = [-1, -1, -2, -4].map((i) => ({
    id: String(i),
    minutes: 5,
    studied_on: day(i),
    course_id: null,
  }));
  expect(streak(rows)).toBe(2);
  expect(streak([])).toBe(0);
});
it("counts only lessons in the selected course", () => {
  const w = {
    learning_objectives: [],
    learning_sessions: [],
    courses: [],
    course_modules: [{ id: "m", course_id: "c", title: "One", position: 0 }],
    lessons: ["m", "m", "other"].map((module_id, i) => ({
      module_id,
      id: String(i),
      done: i !== 1,
      position: i,
      title: "Lesson",
    })),
  };
  expect(curriculum(w, "c").percent).toBe(50);
  expect(curriculum(w, "empty").percent).toBe(0);
});
