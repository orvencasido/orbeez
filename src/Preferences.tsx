import { useState } from "react";
import { ArrowRight, Leaf, Timer, Target, Check, Mail } from "lucide-react";
import { Brand } from "./Auth";
import { db } from "./data";
import type { Profile } from "./profile";

export function Preferences({
  profile,
  email,
  save,
  pending,
  error,
}: {
  profile: Profile;
  email: string;
  save: (p: Profile) => Promise<Profile>;
  pending: boolean;
  error?: string;
}) {
  const welcome = !profile.onboarded;
  const [step, move] = useState(0);
  const [name, setName] = useState(profile.full_name);
  const [focus, setFocus] = useState(profile.learning_focus);
  const [daily, setDaily] = useState(String(profile.daily_minutes));
  const [duration, setDuration] = useState(String(profile.session_minutes));
  const [enabled, setEnabled] = useState(profile.daily_email ?? false);
  const [hour, setHour] = useState(profile.reminder_hour ?? 9);
  const [zone, setZone] = useState(
    profile.reminder_zone ||
      Intl.DateTimeFormat().resolvedOptions().timeZone ||
      "UTC",
  );
  const available = !!db && import.meta.env.VITE_DAILY_EMAIL_ENABLED === "true";
  const [saved, setSaved] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const titles = [
    name.trim() ? "Welcome, " + name.trim() : "Welcome to Orbeez",
    "What are you learning?",
    "Find your rhythm",
  ];
  return (
    <div className={welcome ? "welcome" : "preferences"}>
      {welcome ? (
        <Brand />
      ) : (
        <div className="page-heading">
          <h1>Settings</h1>
          <p>{email || "Demo · Stored on this device"}</p>
        </div>
      )}
      <form
        className="panel stack profile-form"
        onChange={() => setSaved(false)}
        onSubmit={async (e) => {
          e.preventDefault();
          if (welcome && step < 2) {
            move(step + 1);
            return;
          }
          try {
            await save({
              full_name: name.trim(),
              learning_focus: focus.trim(),
              daily_minutes: Number(daily),
              session_minutes: Number(duration),
              onboarded: true,
              daily_email: enabled,
              reminder_hour: hour,
              reminder_zone: zone,
            });
            setSaved(true);
          } catch {
            /* The mutation error is displayed below. */
          }
        }}
      >
        {welcome && (
          <div key={step} aria-live="polite">
            <div className="tea">
              <Leaf size={34} />
            </div>
            <small>Step {step + 1} of 3</small>
            <h1>{titles[step]}</h1>
            {step === 0 && <p>You can change these choices in Settings.</p>}
            {step === 1 && <p>Your focus appears on your dashboard.</p>}
          </div>
        )}
        <div className="profile-fields">
          {(!welcome || step === 0) && (
            <label key="name">
              Display name
              <input
                required
                maxLength={80}
                pattern=".*\S.*"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}
          {(!welcome || step === 1) && (
            <div key="focus">
              <label>
                Learning focus (optional)
                <input
                  maxLength={100}
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  placeholder="Build my first web app"
                />
              </label>
              {welcome && (
                <div className="row flex-wrap mt-3">
                  {["Cloud computing", "Learn Python", "Product design"].map(
                    (s) => (
                      <button
                        type="button"
                        className="plain"
                        key={s}
                        onClick={() => setFocus(s)}
                      >
                        {s}
                      </button>
                    ),
                  )}
                </div>
              )}
            </div>
          )}
          {(!welcome || step === 2) && (
            <>
              <label>
                <span className="row">
                  <Target />
                  Daily goal (minutes)
                </span>
                <input
                  type="number"
                  required
                  min="1"
                  max="1440"
                  value={daily}
                  onChange={(e) => setDaily(e.target.value)}
                />
              </label>
              <label>
                <span className="row">
                  <Timer />
                  Default session length (minutes)
                </span>
                <input
                  type="number"
                  required
                  min="1"
                  max="1440"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </label>
            </>
          )}
        </div>
        {!welcome && (
          <section className="notifications">
            <h2 className="row">
              <Mail />
              Notifications
            </h2>
            <label className="row between">
              Daily study email
              <input
                type="checkbox"
                role="switch"
                checked={enabled}
                disabled={!available && !profile.daily_email}
                onChange={(e) => setEnabled(e.target.checked)}
              />
            </label>
            {available && (
              <p>Only when you have active courses or due objectives.</p>
            )}
            {!available && (
              <p>
                {db
                  ? "Email delivery isn’t configured."
                  : "Unavailable in demo mode."}
              </p>
            )}
            {enabled && (
              <div className="profile-fields">
                <label>
                  Reminder time
                  <select
                    value={hour}
                    onChange={(e) => setHour(Number(e.target.value))}
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i}>
                        {String(i).padStart(2, "0")}:00
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Time zone
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value)}
                  >
                    {[
                      ...new Set([
                        "UTC",
                        zone,
                        ...Intl.supportedValuesOf("timeZone"),
                      ]),
                    ]
                      .sort()
                      .map((z) => (
                        <option key={z}>{z}</option>
                      ))}
                  </select>
                </label>
              </div>
            )}
          </section>
        )}
        {error && <p role="alert">{error}</p>}
        {saved && !welcome && <p role="status">Settings saved.</p>}
        <div className="row between form-actions">
          {welcome && step > 0 && (
            <button
              type="button"
              className="plain"
              disabled={pending}
              onClick={() => move(step - 1)}
            >
              Back
            </button>
          )}
          <button type="submit" disabled={pending} aria-busy={pending}>
            {welcome
              ? step === 2
                ? "Go to dashboard"
                : "Continue"
              : "Save changes"}
            {welcome ? <ArrowRight /> : <Check />}
          </button>
        </div>
      </form>
      {welcome && db && (
        <button
          className="plain"
          disabled={signingOut}
          aria-busy={signingOut}
          onClick={async () => {
            setSigningOut(true);
            const result = await db!.auth.signOut();
            setSigningOut(false);
            if (result.error) setSignOutError(result.error.message);
          }}
        >
          Sign out
        </button>
      )}
      {signOutError && <p role="alert">{signOutError}</p>}
    </div>
  );
}
