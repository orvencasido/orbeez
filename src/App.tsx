import {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import {
  Link,
  NavLink,
  Routes,
  Route,
  useParams,
  useNavigate,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  ExternalLink,
  NotebookPen,
  LayoutDashboard,
  Target,
  Clock3,
  Flame,
  PanelLeft,
  LogOut,
  Plus,
  ArrowRight,
  Trash2,
  ChevronRight,
  Menu,
  GraduationCap,
  Settings,
} from "lucide-react";
import { courseLink } from "./data";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  db,
  load,
  save,
  day,
  streak,
  curriculum,
  type Course,
  type Workspace,
  type Change,
} from "./data";
import { Brand } from "./Auth";
import { LoadingScreen } from "./Skeleton";
import { useProfile, type Profile } from "./profile";
import { Preferences } from "./Preferences";
import { Editor, type Edit } from "./Editor";
const links = [
  ["/", LayoutDashboard, "Dashboard"],
  ["/courses", BookOpen, "My courses"],
  ["/objectives", Target, "Objectives"],
  ["/sessions", Clock3, "Study log"],
  ["/settings", Settings, "Settings"],
] as const;
const Context = createContext<{
  w: Workspace;
  edit: (e: Edit) => void;
  write: (c: Change) => void;
  busy: (table: Change["table"], id: string) => boolean;
}>(null!);
const useStudy = () => useContext(Context);
export function App({ id, email }: { id: string; email: string }) {
  const { profile, update } = useProfile(id);
  const settings = profile.data && (
    <Preferences
      profile={profile.data}
      email={email}
      pending={update.isPending}
      error={update.error?.message}
      save={update.mutateAsync}
    />
  );
  const name = profile.data?.full_name.trim() || "Learner";
  const client = useQueryClient(),
    key = ["workspace", id];
  const {
    data: w,
    error,
    refetch,
  } = useQuery({
    queryKey: key,
    queryFn: load,
    enabled: !!profile.data?.onboarded,
  });
  const [editor, edit] = useState<Edit>(),
    [collapsed, collapse] = useState(false);
  const [notice, setNotice] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const path = useLocation().pathname;
  useEffect(() => {
    drawer.current?.close();
    window.scrollTo(0, 0);
  }, [path]);
  useEffect(() => {
    const t = setTimeout(() => setNotice(""), 2400);
    return () => clearTimeout(t);
  }, [notice]);
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: key });
      edit(undefined);
      setNotice("Saved");
    },
  });
  if (profile.error && !profile.isFetching)
    return (
      <div className="auth">
        Could not load your profile. {profile.error.message}
        <button onClick={() => profile.refetch()}>Retry</button>
      </div>
    );
  if (!profile.data) return <LoadingScreen />;
  if (!profile.data.onboarded) return settings;
  if (error && !w)
    return (
      <div className="auth">
        Could not load your workspace. {error.message}
        <button onClick={() => refetch()}>Retry</button>
      </div>
    );
  if (!w) return <LoadingScreen />;
  const nav = (
    <>
      <Brand />
      {links.map(([to, Icon, label]) => (
        <NavLink
          key={to}
          to={to}
          title={label}
          onClick={() => drawer.current?.close()}
        >
          <Icon />
          <span>{label}</span>
        </NavLink>
      ))}
      <div className="mt-auto">
        {!db ? (
          <div className="demo">
            <b>Demo workspace</b>
            <p>Sample data · Saved on this device</p>
          </div>
        ) : (
          <button
            className="plain"
            title="Sign out"
            aria-busy={signingOut}
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true);
              const { error } = await db!.auth.signOut();
              setSigningOut(false);
              if (error) setNotice(error.message);
              else client.clear();
            }}
          >
            <LogOut />
            <span>Sign out</span>
          </button>
        )}
      </div>
    </>
  );
  return (
    <Context.Provider
      value={{
        w,
        edit: (e) => {
          mutation.reset();
          edit(e);
        },
        write: (c) => mutation.mutate(c),
        busy: (table, id) =>
          !editor &&
          mutation.isPending &&
          mutation.variables.table === table &&
          mutation.variables.id === id,
      }}
    >
      <div className={"shell " + (collapsed ? "compact" : "")}>
        <aside>{nav}</aside>
        <dialog
          ref={drawer}
          className="drawer"
          onClick={(e) => {
            if (e.target === e.currentTarget) e.currentTarget.close();
          }}
        >
          <nav>{nav}</nav>
        </dialog>
        <div className="min-w-0">
          <header>
            <button
              className="plain desktop"
              aria-label="Toggle sidebar"
              onClick={() => collapse(!collapsed)}
            >
              <PanelLeft />
            </button>
            <button
              className="plain mobile"
              aria-label="Menu"
              onClick={() => drawer.current?.showModal()}
            >
              <Menu />
            </button>
            {path === "/" && <b>Dashboard</b>}
            <span className="grow" />
            {!db && <em>Demo</em>}
            <b className="row">
              <Flame color="#bc803e" />
              {streak(w.learning_sessions)} days
            </b>
            <Link
              className="avatar"
              aria-label="Profile settings"
              to="/settings"
            >
              {Array.from(name)[0].toUpperCase()}
            </Link>
          </header>
          <main>
            {error && (
              <button role="alert" onClick={() => refetch()}>
                Couldn't refresh. Retry
              </button>
            )}
            <fieldset disabled={mutation.isPending}>
              <Routes>
                <Route path="/" element={<Home profile={profile.data} />} />
                <Route path="/settings" element={settings} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:id" element={<Detail />} />
                <Route path="/objectives" element={<Objectives />} />
                <Route path="/sessions" element={<Sessions />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </fieldset>
          </main>
        </div>
      </div>
      {editor ? (
        <Editor
          sessionMinutes={profile.data.session_minutes}
          edit={editor}
          w={w}
          close={() => edit(undefined)}
          save={mutation.mutate}
          pending={mutation.isPending}
          error={mutation.error?.message}
        />
      ) : mutation.error ? (
        <button role="alert" className="toast" onClick={() => mutation.reset()}>
          {mutation.error.message} ×
        </button>
      ) : (
        notice && (
          <div role="status" className="toast">
            {notice}
          </div>
        )
      )}
    </Context.Provider>
  );
}
function Title({
  children,
  action,
  label,
}: {
  children: ReactNode;
  action: Edit;
  label: string;
}) {
  const { edit } = useStudy();
  return (
    <div className="page-heading">
      <h1>{children}</h1>
      <button onClick={() => edit(action)}>
        <Plus />
        {label}
      </button>
    </div>
  );
}
function Home({ profile }: { profile: Profile }) {
  const { w } = useStudy();
  const recent = [...w.learning_sessions].sort((a, b) =>
    b.studied_on.localeCompare(a.studied_on),
  );
  const active = w.courses.filter((c) => c.status === "active");
  const next =
    recent.map((s) => active.find((c) => c.id === s.course_id)).find(Boolean) ||
    active[0];
  const today = w.learning_objectives.filter((o) => o.due === day());
  const chart = Array.from({ length: 7 }, (_, i) => ({
    name: new Date(day(i - 6) + "T12:00").toLocaleDateString("en", {
      weekday: "short",
    }),
    minutes: recent
      .filter((s) => s.studied_on === day(i - 6))
      .reduce((n, s) => n + s.minutes, 0),
  }));
  const total = recent.reduce((n, s) => n + s.minutes, 0);
  return (
    <>
      <small>
        {new Date().toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}
      </small>
      <Title action={{ kind: "session" }} label="Log time">
        Hello, {profile.full_name.trim() || "Learner"}
      </Title>
      <section className="goal">
        <div className="row between flex-wrap">
          <b>{profile.learning_focus || "Daily study goal"}</b>
          <span>
            {chart[6].minutes} / {profile.daily_minutes} min today
          </span>
        </div>
        <progress
          aria-label="Daily study goal"
          value={Math.min(chart[6].minutes, profile.daily_minutes)}
          max={profile.daily_minutes}
        />
      </section>
      <div className="stats">
        {(
          [
            [BookOpen, "Active courses", active.length],
            [
              GraduationCap,
              "Completed courses",
              w.courses.filter((c) => c.status === "completed").length,
            ],
            [
              Clock3,
              "Study time",
              Math.floor(total / 60) + "h " + (total % 60) + "m",
            ],
            [
              Target,
              "Today’s objectives",
              today.filter((o) => o.done).length + " / " + today.length,
            ],
          ] as const
        ).map(([Icon, title, value]) => (
          <div key={title} className="row">
            <Icon />
            <div>
              <p>{title}</p>
              <h2>{value}</h2>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard">
        <div className="stack">
          <section className="hero">
            {next ? (
              <CourseCard c={next} hero />
            ) : (
              <>
                <h2>No active courses</h2>
                <Link className="btn" to="/courses">
                  View courses <ArrowRight />
                </Link>
              </>
            )}
          </section>
          <section className="panel">
            <div className="row between">
              <h2>Learning activity</h2>
              <p>Last 7 days</p>
            </div>
            <p>{chart.reduce((n, d) => n + d.minutes, 0)} minutes studied</p>
            <div className="h-44 mt-5">
              <ResponsiveContainer>
                <BarChart data={chart}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    fontSize={12}
                  />
                  <YAxis
                    width={32}
                    axisLine={false}
                    tickLine={false}
                    fontSize={11}
                  />
                  <Tooltip cursor={{ fill: "#f0f3e9" }} />
                  <Bar
                    dataKey="minutes"
                    fill="#879b72"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
        <div className="stack">
          <Objectives today />
          <Sessions short />
        </div>
      </div>
    </>
  );
}
function CourseTools({ c }: { c: Course }) {
  const { edit } = useStudy();
  const href = courseLink(c.course_url);
  return (
    <div className="row flex-wrap border-t border-stone-200 pt-3">
      <button
        className="plain"
        onClick={() => edit({ kind: "notes", course: c })}
      >
        <NotebookPen />
        {c.notes ? "View notes" : "Add notes"}
      </button>
      {href ? (
        <a
          className="row"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={href}
        >
          <ExternalLink />
          Open {new URL(href).hostname.replace(/^www\./, "")}
        </a>
      ) : (
        <button
          className="plain"
          onClick={() => edit({ kind: "course", course: c })}
        >
          <Plus />
          Add link
        </button>
      )}
    </div>
  );
}
function CourseCard({ c, hero = false }: { c: Course; hero?: boolean }) {
  const { w } = useStudy(),
    { percent, done, lessons } = curriculum(w, c.id);
  const subtitle = [c.provider, lessons.find((l) => !l.done)?.title]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="stack">
      <div>
        <h2>{c.title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div>
        <div className="row between">
          <p>
            {done} of {lessons.length} lessons
          </p>
          <b>{percent}%</b>
        </div>
        <progress max="100" value={percent} />
      </div>
      <Link className={hero ? "btn" : "row"} to={"/courses/" + c.id}>
        {hero ? "Resume course" : "Open course"} <ArrowRight />
      </Link>
      {!hero && <CourseTools c={c} />}
    </div>
  );
}
function Courses() {
  const { w, busy } = useStudy(),
    [search, set] = useState("");
  const results = w.courses.filter((c) =>
    (c.title + " " + c.provider + " " + c.status)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <>
      <Title action={{ kind: "course" }} label="New course">
        My courses
      </Title>
      <input
        type="search"
        placeholder="Search courses"
        title="Search by course, provider or status"
        aria-label="Search courses"
        value={search}
        onChange={(e) => set(e.target.value)}
      />
      <div className="cards mt-5">
        {results.map((c) => (
          <section
            className="panel"
            key={c.id}
            aria-busy={busy("courses", c.id)}
          >
            <em>{c.status}</em>
            <CourseCard c={c} />
          </section>
        ))}
        {!results.length && <p>{search ? "No matches." : "No courses yet."}</p>}
      </div>
    </>
  );
}
function Detail() {
  const { w, edit, write, busy } = useStudy(),
    { id } = useParams(),
    go = useNavigate();
  const c = w.courses.find((c) => c.id === id);
  if (!c) return <Navigate to="/courses" replace />;
  const { modules, done, lessons } = curriculum(w, c.id);
  return (
    <div className="stack">
      <Link to="/courses">← My courses</Link>
      <Title action={{ kind: "module", parent: c.id }} label="Add module">
        {c.title}
      </Title>
      <section className="panel stack">
        <b>{[c.provider, c.status].filter(Boolean).join(" · ")}</b>
        {c.description && <p>{c.description}</p>}
        <CourseTools c={c} />
        <p>
          {done}/{lessons.length} lessons ·{" "}
          {w.learning_sessions
            .filter((s) => s.course_id === id)
            .reduce((n, s) => n + s.minutes, 0)}{" "}
          minutes
        </p>
        <div className="row flex-wrap">
          <button onClick={() => edit({ kind: "session", parent: id })}>
            Log time
          </button>
          <button
            className="plain"
            onClick={() => edit({ kind: "course", course: c })}
          >
            Edit course
          </button>
          <button
            className="plain"
            onClick={() => {
              if (
                confirm("Delete this course, its notes, modules and lessons?")
              ) {
                write({ table: "courses", id });
                go("/courses");
              }
            }}
          >
            Delete course
          </button>
        </div>
      </section>
      {!modules.length && <p>No modules yet.</p>}
      {modules.map((m) => (
        <section
          key={m.id}
          className="panel"
          aria-busy={busy("course_modules", m.id)}
        >
          <div className="row between">
            <h2>{m.title}</h2>
            <Remove
              onClick={() => write({ table: "course_modules", id: m.id })}
            />
          </div>
          {lessons
            .filter((l) => l.module_id === m.id)
            .map((l) => (
              <div
                key={l.id}
                className="line"
                aria-busy={busy("lessons", l.id)}
              >
                <label>
                  <input
                    type="checkbox"
                    checked={l.done}
                    onChange={() =>
                      write({
                        table: "lessons",
                        id: l.id,
                        values: { done: !l.done },
                      })
                    }
                  />
                  {l.title}
                </label>
                <Remove onClick={() => write({ table: "lessons", id: l.id })} />
              </div>
            ))}
          <button
            className="plain"
            onClick={() => edit({ kind: "lesson", parent: m.id })}
          >
            <Plus />
            Add lesson
          </button>
        </section>
      ))}
      <Objectives course={id} />
    </div>
  );
}
function Remove({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="plain"
      aria-label="Delete"
      onClick={() =>
        confirm("Delete this item and any lessons inside it?") && onClick()
      }
    >
      <Trash2 />
    </button>
  );
}
function Objectives({ today, course }: { today?: boolean; course?: string }) {
  const { w, edit, write, busy } = useStudy();
  const standalone = !today && !course;
  const items = w.learning_objectives
    .filter(
      (o) => (!today || o.due === day()) && (!course || course === o.course_id),
    )
    .sort((a, b) => a.due.localeCompare(b.due));
  return (
    <>
      {standalone && (
        <Title action={{ kind: "objective" }} label="Add objective">
          Objectives
        </Title>
      )}
      <section className="panel">
        {!standalone && (
          <div className="row between">
            <h2>{today ? "Today’s objectives" : "Objectives"}</h2>
            <button
              className="plain"
              aria-label="Add objective"
              onClick={() => edit({ kind: "objective", parent: course })}
            >
              <Plus />
            </button>
          </div>
        )}
        {!items.length && (
          <p className="empty">
            {today ? "Nothing due today." : "No objectives yet."}
          </p>
        )}
        {items.map((o) => (
          <div
            key={o.id}
            className="line"
            aria-busy={busy("learning_objectives", o.id)}
          >
            <label>
              <input
                type="checkbox"
                checked={o.done}
                onChange={() =>
                  write({
                    table: "learning_objectives",
                    id: o.id,
                    values: { done: !o.done },
                  })
                }
              />
              <span>
                {o.title}
                <p>
                  {!today && o.due + " "}
                  {w.courses.find((c) => c.id === o.course_id)?.title}
                </p>
              </span>
            </label>
            {!today && (
              <Remove
                onClick={() =>
                  write({ table: "learning_objectives", id: o.id })
                }
              />
            )}
          </div>
        ))}
        {today && (
          <Link className="row mt-4" to="/objectives">
            All objectives <ChevronRight />
          </Link>
        )}
      </section>
    </>
  );
}
function Sessions({ short }: { short?: boolean }) {
  const { w, edit, write, busy } = useStudy();
  const list = [...w.learning_sessions]
    .sort((a, b) => b.studied_on.localeCompare(a.studied_on))
    .slice(0, short ? 3 : undefined);
  return (
    <>
      {!short && (
        <Title action={{ kind: "session" }} label="Log time">
          Study log
        </Title>
      )}
      <section className="panel">
        {short && (
          <div className="row between">
            <h2>Recent sessions</h2>
            <Link to="/sessions">View all</Link>
          </div>
        )}
        {!list.length && <p className="empty">No sessions yet.</p>}
        {list.map((s) => (
          <div
            key={s.id}
            className="line"
            aria-busy={busy("learning_sessions", s.id)}
          >
            <div>
              {w.courses.find((c) => c.id === s.course_id)?.title ||
                "Independent study"}
              <p>{s.studied_on}</p>
            </div>
            <em>{s.minutes} min</em>
            {!short && (
              <Remove
                onClick={() => write({ table: "learning_sessions", id: s.id })}
              />
            )}
          </div>
        ))}
      </section>
    </>
  );
}
