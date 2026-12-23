import { createClient } from "@supabase/supabase-js";
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } =
  import.meta.env;
export const db = url && key ? createClient(url, key) : null;
export type Course = {
  course_url?: string | null;
  notes?: string;
  id: string;
  title: string;
  provider: string;
  description: string;
  status: string;
};
export function courseLink(value?: string | null) {
  if (!value || !/^https?:\/\//i.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}
type Module = {
  id: string;
  title: string;
  course_id: string;
  position: number;
};
type Lesson = {
  id: string;
  title: string;
  module_id: string;
  done: boolean;
  position: number;
};
type Objective = {
  id: string;
  title: string;
  done: boolean;
  due: string;
  course_id: string | null;
};
type Study = {
  id: string;
  minutes: number;
  studied_on: string;
  course_id: string | null;
};
export type Workspace = {
  courses: Course[];
  course_modules: Module[];
  lessons: Lesson[];
  learning_objectives: Objective[];
  learning_sessions: Study[];
};
type Table = keyof Workspace;
export function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function streak(sessions: Study[]) {
  const dates = new Set(sessions.map((s) => s.studied_on));
  const start = dates.has(day()) ? 0 : 1;
  let count = 0;
  while (dates.has(day(-start - count))) count++;
  return count;
}
export function curriculum(w: Workspace, id: string) {
  const modules = w.course_modules.filter((m) => m.course_id === id);
  const lessons = modules.flatMap((m) =>
    w.lessons.filter((l) => l.module_id === m.id),
  );
  const done = lessons.filter((l) => l.done).length;
  return {
    modules,
    lessons,
    done,
    percent: lessons.length ? Math.round((100 * done) / lessons.length) : 0,
  };
}
function seed(): Workspace {
  return {
    courses: [
      {
        id: "1",
        title: "Docker Fundamentals",
        provider: "Docker Docs",
        description: "Build, ship and run containerized applications.",
        status: "active",
      },
      {
        id: "2",
        title: "Python for Automation",
        provider: "Self-study",
        description: "Automate everyday tasks with scripts.",
        status: "active",
      },
    ],
    course_modules: [
      {
        id: "a",
        course_id: "1",
        title: "Working with containers",
        position: 0,
      },
      { id: "b", course_id: "2", title: "Scripting basics", position: 0 },
    ],
    lessons: [
      "Images and registries",
      "Run your first container",
      "Persistent volumes",
      "Container networking",
      "Reading files",
      "Processing CSV data",
      "Automating reports",
    ].map((title, i) => ({
      id: String(i),
      title,
      done: [0, 1, 4].includes(i),
      module_id: i < 4 ? "a" : "b",
      position: i,
    })),
    learning_objectives: [
      "Run a container locally",
      "Mount a persistent volume",
      "Parse a CSV file",
    ].map((title, i) => ({
      id: String(i),
      title,
      done: i === 0,
      due: day(),
      course_id: i === 2 ? "2" : "1",
    })),
    learning_sessions: [25, 45, 35, 60, 0, 40, 20].flatMap((minutes, i) =>
      minutes
        ? [
            {
              id: String(i),
              minutes,
              studied_on: day(-i),
              course_id: i % 2 ? "2" : "1",
            },
          ]
        : [],
    ),
  };
}
const storage = "orbeez.demo.v1";
const tables: Table[] = [
  "courses",
  "course_modules",
  "lessons",
  "learning_objectives",
  "learning_sessions",
];
export async function load(): Promise<Workspace> {
  if (!db) {
    const raw = localStorage.getItem(storage);
    if (raw) return JSON.parse(raw);
    const data = seed();
    localStorage.setItem(storage, JSON.stringify(data));
    return data;
  }
  const client = db;
  return Object.fromEntries(
    await Promise.all(
      tables.map(async (t) => {
        const rows: unknown[] = [];
        for (let start = 0; ; start += 500) {
          const { data, error } = await client
            .from(t)
            .select("*")
            .order(t === "courses" ? "updated_at" : "created_at", {
              ascending: t !== "courses",
            })
            .order("id")
            .range(start, start + 499);
          if (error) throw error;
          rows.push(...data);
          if (data.length < 500) break;
        }
        return [t, rows];
      }),
    ),
  ) as Workspace;
}
export type Change = {
  table: Table;
  id?: string;
  values?: Record<string, unknown>;
};
export async function save({ table, id, values }: Change) {
  if (db) {
    const q = db.from(table);
    const request = id
      ? (values ? q.update(values) : q.delete()).eq("id", id)
      : q.insert(values!);
    const { error } = await request.select("id").single();
    if (error) throw error;
    return;
  }
  const w = await load();
  const rows: { id: string }[] = w[table];
  if (!id)
    rows[table === "courses" ? "unshift" : "push"](
      Object.assign({ id: crypto.randomUUID() }, values),
    );
  else if (values)
    Object.assign(
      rows.find((r) => r.id === id)!,
      values,
    );
  else {
    const index = rows.findIndex((r) => r.id === id);
    if (index < 0) throw Error("Item no longer exists");
    rows.splice(index, 1);
    if (table === "courses") {
      w.course_modules = w.course_modules.filter((m) => m.course_id !== id);
      for (const row of [...w.learning_sessions, ...w.learning_objectives])
        if (row.course_id === id) row.course_id = null;
    }
    w.lessons = w.lessons.filter((l) =>
      w.course_modules.some((m) => m.id === l.module_id),
    );
  }
  localStorage.setItem(storage, JSON.stringify(w));
}
