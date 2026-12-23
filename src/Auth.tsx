import { LoadingScreen } from "./Skeleton";
import { AppIcon } from "./AppIcon";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { db } from "./data";
import type { Session } from "@supabase/supabase-js";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
const pages = new Map([
  ["/sign-in", "Sign in"],
  ["/sign-up", "Sign up"],
  ["/forgot-password", "Forgot password"],
  ["/reset", "Reset password"],
]);
export function Brand() {
  return (
    <strong className="brand">
      <AppIcon />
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
  children: (id: string, email: string) => ReactNode;
}) {
  const [session, set] = useState<Session | null>();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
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
        full_name: signup
          ? z.string().trim().min(1, "Enter your name.").max(80)
          : z.string(),
        email: reset ? z.string() : schema.shape.email,
        password: forgot
          ? z.string()
          : signup || reset
            ? schema.shape.password
            : z.string().min(1),
      }),
    ),
    defaultValues: { email: "", password: "", full_name: "" },
  });
  useEffect(() => {
    clear();
    show(pathname === "/sign-in" ? (state?.notice ?? "") : "");
  }, [pathname, clear, state]);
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
  if (!db) return children("demo", "");
  if (session === undefined) return <LoadingScreen />;
  if (session && mode && !reset && !(signup && isSubmitting))
    return <Navigate replace to={state?.from || "/"} />;
  if (session && !mode)
    return children(session.user.id, session.user.email || "");
  if (!mode)
    return <Navigate replace to="/sign-in" state={{ from: pathname }} />;
  return (
    <main className="auth">
      <Brand />
      <form
        className="panel stack auth-panel"
        onSubmit={handleSubmit(async ({ email, password, full_name }) => {
          const auth = db!.auth;
          try {
            if (signup) {
              const { data, error } = await auth.signUp({
                email,
                password,
                options: {
                  emailRedirectTo: location.origin,
                  data: { full_name },
                },
              });
              if (error) return show(error.message);
              // Supabase starts a session when email confirmation is disabled.
              if (data.session) {
                const result = await auth.signOut({ scope: "local" });
                if (result.error) return show(result.error.message);
              }
              clear();
              navigate("/sign-in", {
                replace: true,
                state: {
                  from: state?.from,
                  notice: data.session
                    ? "Account created. Sign in to continue."
                    : "Check your email to confirm your account before signing in.",
                },
              });
              return;
            }
            const { error } = reset
              ? await auth.updateUser({ password })
              : forgot
                ? await auth.resetPasswordForEmail(email, {
                    redirectTo: location.origin + "/reset",
                  })
                : await auth.signInWithPassword({ email, password });
            if (error) show(error.message);
            else if (reset) {
              history.replaceState(null, "", "/");
              location.reload();
            } else if (forgot) show("Check your email for a link to continue.");
          } catch {
            show("Unable to connect. Please try again.");
          }
        })}
      >
        <h1>{mode}</h1>
        {signup && (
          <label>
            Name
            <input
              type="text"
              autoComplete="name"
              maxLength={80}
              {...register("full_name")}
            />
            {errors.full_name?.message}
          </label>
        )}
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
        <button aria-busy={isSubmitting} disabled={isSubmitting}>
          {forgot ? "Send reset link" : mode}
        </button>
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
