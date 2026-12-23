import { Button } from "./components/ui/button";
import { useEffect, useRef } from "react";
import {
  courseLink,
  day,
  type Change,
  type Workspace,
  type Course,
} from "./data";
export type Edit = {
  kind: "course" | "module" | "lesson" | "objective" | "session" | "notes";
  course?: Course;
  parent?: string;
};
export function Editor({
  sessionMinutes,
  edit: { kind, course, parent },
  close,
  save,
  w,
  error,
  pending,
}: {
  sessionMinutes: number;
  edit: Edit;
  close: () => void;
  save: (c: Change) => void;
  w: Workspace;
  error?: string;
  pending: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="editor-title" onCancel={close}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            get = (k: string) => String(f.get(k) || "").trim(),
            title = get("title"),
            course_id = get("course") || null;
          switch (kind) {
            case "notes":
              return save({
                table: "courses",
                id: course!.id,
                values: { notes: f.get("notes") },
              });
            case "course":
              return save({
                table: "courses",
                id: course?.id,
                values: {
                  title,
                  description: get("description"),
                  provider: get("provider"),
                  course_url: courseLink(get("course_url")),
                  notes: f.get("notes"),
                  status: get("status"),
                },
              });
            case "module":
              return save({
                table: "course_modules",
                values: { title, course_id: parent },
              });
            case "lesson":
              return save({
                table: "lessons",
                values: { title, module_id: parent, done: false },
              });
            case "objective":
              return save({
                table: "learning_objectives",
                values: { title, course_id, due: get("date"), done: false },
              });
            case "session":
              return save({
                table: "learning_sessions",
                values: {
                  minutes: Number(get("minutes")),
                  course_id,
                  studied_on: get("date"),
                },
              });
          }
        }}
      >
        <h2 id="editor-title">
          {kind === "notes"
            ? course?.title
            : course
              ? "Edit course"
              : kind === "session"
                ? "Log study time"
                : "Add " + kind}
        </h2>
        {kind === "notes" ? null : kind !== "session" ? (
          <label>
            Title
            <input
              name="title"
              required
              maxLength={150}
              pattern=".*\S.*"
              defaultValue={course?.title}
            />
          </label>
        ) : (
          <label>
            Minutes
            <input
              type="number"
              name="minutes"
              required
              min={1}
              max={1440}
              defaultValue={sessionMinutes}
            />
          </label>
        )}
        {kind === "course" && (
          <>
            <label>
              Provider
              <input name="provider" defaultValue={course?.provider} />
            </label>
            <label>
              Course URL
              <input
                type="url"
                name="course_url"
                placeholder="https://www.udemy.com/course/…"
                defaultValue={course?.course_url ?? ""}
                onChange={(e) => {
                  const input = e.currentTarget;
                  input.setCustomValidity(
                    input.value && !courseLink(input.value)
                      ? "Enter an HTTP or HTTPS address without login details."
                      : "",
                  );
                }}
              />
            </label>
            <label>
              Description
              <textarea name="description" defaultValue={course?.description} />
            </label>
            <label>
              Status
              <select name="status" defaultValue={course?.status}>
                {["active", "paused", "completed", "archived"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </>
        )}
        {(kind === "notes" || kind === "course") && (
          <label>
            Course notes
            <textarea
              name="notes"
              rows={kind === "notes" ? 12 : 3}
              defaultValue={course?.notes}
            />
          </label>
        )}
        {(kind === "session" || kind === "objective") && (
          <>
            <label>
              Course
              <select name="course" defaultValue={parent}>
                <option value="">Independent study</option>
                {w.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {kind === "session" ? "Study date" : "Due date"}
              <input
                type="date"
                name="date"
                required
                max={kind === "session" ? day() : undefined}
                defaultValue={day()}
              />
            </label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="row justify-end">
          <Button variant="ghost" type="button" onClick={close}>
            Cancel
          </Button>
          <Button aria-busy={pending} disabled={pending}>
            Save
          </Button>
        </div>
      </form>
    </dialog>
  );
}
