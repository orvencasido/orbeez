import { useLocation } from "react-router-dom";

function Bone({
  width = "100%",
  height = 14,
}: {
  width?: string;
  height?: number;
}) {
  return (
    <span aria-hidden="true" className="skeleton" style={{ width, height }} />
  );
}

function Fields({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <div className="grid gap-2" key={i}>
      <Bone width="30%" />
      <Bone height={44} />
    </div>
  ));
}

function Rows({
  count = 3,
  checks = false,
  standalone = false,
}: {
  count?: number;
  checks?: boolean;
  standalone?: boolean;
}) {
  return (
    <div className="panel">
      {!standalone && (
        <div className="row between mb-3">
          <Bone width="45%" height={22} />
          <Bone width="12%" height={25} />
        </div>
      )}
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="line">
          {checks && <Bone width="18px" height={18} />}
          <div className="grid grow gap-2">
            <Bone width={i % 2 ? "54%" : "72%"} />
            <Bone width="36%" height={11} />
          </div>
          {!checks && <Bone width="18%" height={24} />}
        </div>
      ))}
    </div>
  );
}

function Course({ hero = false }) {
  return (
    <div className={hero ? "hero stack" : "panel stack"}>
      <Bone width="28%" />
      <Bone width="72%" height={26} />
      <Bone width="52%" />
      <Bone height={8} />
      <Bone width="42%" height={40} />
    </div>
  );
}

function Content({ path }: { path: string }) {
  const title = (
    <div className="page-heading">
      <Bone width="46%" height={32} />
      <Bone width="25%" height={42} />
    </div>
  );
  if (path === "/settings")
    return (
      <>
        {title}
        <div className="panel stack profile-form">
          <div className="profile-fields">
            <Fields count={4} />
          </div>
          <Bone height={125} />
          <div className="row justify-end">
            <Bone width="30%" height={42} />
          </div>
        </div>
      </>
    );
  if (path === "/objectives" || path === "/sessions")
    return (
      <>
        {title}
        <Rows standalone count={6} checks={path === "/objectives"} />
      </>
    );
  if (path === "/courses")
    return (
      <>
        {title}
        <Bone height={46} />
        <div className="cards mt-5">
          <Course />
          <Course />
          <Course />
        </div>
      </>
    );
  if (path.startsWith("/courses/"))
    return (
      <div className="stack">
        <Bone width="20%" />
        {title}
        <Course />
        <Rows checks />
        <Rows checks />
      </div>
    );
  return (
    <>
      <Bone width="20%" />
      {title}
      <div className="goal stack">
        <Bone width="48%" />
        <Bone height={7} />
      </div>
      <div className="stats">
        {[1, 2, 3, 4].map((n) => (
          <div className="row" key={n}>
            <Bone width="26%" height={38} />
            <div className="grid grow gap-2">
              <Bone width="80%" />
              <Bone width="50%" height={20} />
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard">
        <div className="stack">
          <Course hero />
          <div className="panel stack">
            <Bone width="40%" height={22} />
            <div className="flex h-44 items-end justify-around">
              {[45, 84, 62, 120, 105, 68, 140].map((h) => (
                <Bone key={h} width="9%" height={h} />
              ))}
            </div>
          </div>
        </div>
        <div className="stack">
          <Rows checks />
          <Rows />
        </div>
      </div>
    </>
  );
}

export function LoadingScreen() {
  const { pathname } = useLocation();
  const authFields: Record<string, number> = {
    "/sign-in": 2,
    "/sign-up": 3,
    "/reset": 1,
    "/forgot-password": 1,
  };
  if (authFields[pathname])
    return (
      <main className="auth stack" role="status" aria-label="Loading account">
        <Bone width="38%" height={36} />
        <div className="panel stack">
          <Bone width="50%" height={32} />
          <Fields count={authFields[pathname]} />
          <Bone height={44} />
          <Bone width="40%" />
        </div>
      </main>
    );
  return (
    <div role="status" aria-label="Loading workspace" className="shell">
      <aside>
        <Bone width="74%" height={36} />
        <div className="stack mt-8">
          {[75, 83, 68, 64, 59].map((n) => (
            <div className="row" key={n}>
              <Bone width="20px" height={20} />
              <Bone width={n + "%"} />
            </div>
          ))}
        </div>
      </aside>
      <div className="min-w-0">
        <header>
          {pathname === "/" && <Bone width="20%" />}
          <span className="grow" />
          <Bone width="14%" />
          <Bone width="38px" height={38} />
        </header>
        <main>
          <Content path={pathname} />
        </main>
      </div>
    </div>
  );
}
