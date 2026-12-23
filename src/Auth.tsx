import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { db } from "./data";
import type { Session } from "@supabase/supabase-js";
import { Link, Navigate, useLocation } from "react-router-dom";
const pages = new Map([
  ["/sign-in", "Sign in"],
  ["/sign-up", "Sign up"],
  ["/forgot-password", "Forgot password"],
  ["/reset", "Reset password"],
]);
export function Brand() {
  return (
    <strong className="brand">
      <i />
      Orbeez
    </strong>
  );
}
const schema = z.object({
  email: z.email(),
  password: z.string().min(8, "Use at least 8 characters."),
});
export function Auth({
  children,
}: {
  children: (id: string, name: string) => ReactNode;
}) {
  const [session, set] = useState<Session | null>();
  const { pathname, state } = useLocation();
  const mode = pages.get(pathname);
  const [message, show] = useState("");
  const reset = mode === "Reset password",
    forgot = mode === "Forgot password",
    signup = mode === "Sign up";
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset: clear,
  } = useForm({
    resolver: zodResolver(
      schema.extend({
        email: reset ? z.string() : schema.shape.email,
        password: forgot
          ? z.string()
          : signup || reset
            ? schema.shape.password
            : z.string().min(1),
      }),
    ),
    defaultValues: { email: "", password: "" },
  });
  useEffect(() => {
    clear();
    show("");
  }, [pathname, clear]);
  useEffect(() => {
    if (!db) return;
    const { data } = db.auth.onAuthStateChange((event, s) => {
      set(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  if (!db && (import.meta.env.PROD || import.meta.env.MODE === "supabase"))
    return (
      <main className="auth">
        <Brand />
        <p>
          Connect Supabase by setting VITE_SUPABASE_URL and
          VITE_SUPABASE_PUBLISHABLE_KEY, then restart or rebuild Orbeez.
        </p>
      </main>
    );
  if (!db) return children("demo", "Orven");
  if (session === undefined)
    return <p role="status">Opening your workspace…</p>;
  if (session && mode && !reset)
    return <Navigate replace to={state?.from || "/"} />;
  if (session && !reset)
    return children(
      session.user.id,
      session.user.email?.split("@")[0] || "Learner",
    );
  if (!mode)
    return <Navigate replace to="/sign-in" state={{ from: pathname }} />;
  return (
    <main className="auth">
      <Brand />
      <form
        className="panel stack auth-panel"
        onSubmit={handleSubmit(async ({ email, password }) => {
          const auth = db!.auth;
          try {
            const { error } = reset
              ? await auth.updateUser({ password })
              : forgot
                ? await auth.resetPasswordForEmail(email, {
                    redirectTo: location.origin + "/reset",
                  })
                : signup
                  ? await auth.signUp({
                      email,
                      password,
                      options: { emailRedirectTo: location.origin },
                    })
                  : await auth.signInWithPassword({ email, password });
            if (error) show(error.message);
            else if (reset) {
              history.replaceState(null, "", "/");
              location.reload();
            } else if (forgot || signup)
              show("Check your email for a link to continue.");
          } catch {
            show("Unable to connect. Please try again.");
          }
        })}
      >
        <div>
          <small>Your learning space</small>
          <h1>{mode}</h1>
          <p>
            {signup
              ? "Create an account to keep your courses and notes in sync."
              : forgot
                ? "Enter your email to receive a password reset link."
                : reset
                  ? "Choose a new password for your account."
                  : "Welcome back. Pick up where you left off."}
          </p>
        </div>
        {reset ? null : (
          <label>
            Email
            <input autoComplete="email" type="email" {...register("email")} />
            {errors.email?.message}
          </label>
        )}
        {forgot ? null : (
          <label>
            {reset ? "New password" : "Password"}
            <input
              autoComplete={
                signup || reset ? "new-password" : "current-password"
              }
              type="password"
              {...register("password")}
            />
            {errors.password?.message}
          </label>
        )}
        {(signup || reset) && <p>Use at least 8 characters.</p>}
        <button disabled={isSubmitting}>{mode}</button>
        {message && <span role="status">{message}</span>}
        {mode === "Sign in" && (
          <Link to="/forgot-password" state={state}>
            Forgot password?
          </Link>
        )}
        <div className="border-t border-stone-200 pt-4">
          {mode === "Sign in" ? (
            <>
              New to Orbeez?{" "}
              <Link to="/sign-up" state={state}>
                Sign up
              </Link>
            </>
          ) : (
            <Link to="/sign-in" state={state}>
              Back to sign in
            </Link>
          )}
        </div>
      </form>
    </main>
  );
}
