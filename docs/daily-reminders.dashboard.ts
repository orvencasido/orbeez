type Digest = {
  recipient_id: string;
  local_day: string;
  email: string;
  full_name: string;
  courses: string[];
  objectives: string[];
};
type Config = {
  site: string;
  from: string;
  apiKey: string;
  url: string;
  serviceKey: string;
};

export async function deliver(config: Config, send = fetch) {
  const rest = config.url + "/rest/v1/";
  const headers = {
    apikey: config.serviceKey,
    Authorization: "Bearer " + config.serviceKey,
    "Content-Type": "application/json",
  };
  const claimed = await send(rest + "rpc/claim_daily_reminders", {
    method: "POST",
    headers,
    body: "{}",
  });
  if (!claimed.ok) throw Error("Unable to claim reminders");
  const rows: Digest[] = await claimed.json();
  let sent = 0;
  for (const row of rows) {
    const section = (title: string, items: string[]) =>
      items.length
        ? [title, ...items.map((t) => "• " + t.replace(/[\r\n]+/g, " ")), ""]
        : [];
    const text = [
      "Hi " + (row.full_name.trim() || "there") + ",",
      "",
      "Ready for a little study time? Here’s where you can pick up today.",
      "",
      ...section("Due or overdue", row.objectives),
      ...section("Active courses", row.courses),
      "Continue learning: " + config.site + "/courses",
      "Review objectives: " + config.site + "/objectives",
      "",
      "Change your reminder time or turn off daily emails: " +
        config.site +
        "/settings",
    ].join("\n");
    try {
      const response = await send("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: "Bearer " + config.apiKey,
          "Content-Type": "application/json",
          "Idempotency-Key": "study/" + row.recipient_id + "/" + row.local_day,
        },
        body: JSON.stringify({
          from: config.from,
          to: [row.email],
          subject: "Your daily Orbeez study reminder",
          text,
        }),
      });
      await response.text();
      if (response.ok) {
        const marked = await send(
          rest +
            "reminder_deliveries?user_id=eq." +
            row.recipient_id +
            "&local_day=eq." +
            row.local_day,
          {
            method: "PATCH",
            headers,
            body: JSON.stringify({ sent_at: new Date().toISOString() }),
          },
        );
        if (marked.ok) sent++;
      }
    } catch {
      // Unacknowledged reservations become eligible for retry within the hour.
    }
    if (rows.length > 1)
      await new Promise((resolve) => setTimeout(resolve, 600));
  }
  return { sent, failed: rows.length - sent };
}

Deno.serve(async (request) => {
  const secret = Deno.env.get("REMINDER_SECRET");
  if (
    request.method !== "POST" ||
    !secret ||
    request.headers.get("x-reminder-secret") !== secret
  )
    return new Response("Forbidden", { status: 403 });

  const required = (name: string) => {
    const value = Deno.env.get(name);
    if (!value) throw Error("Missing " + name);
    return value;
  };
  try {
    const site = new URL(required("ORBEEZ_SITE_URL"));
    if (site.protocol !== "https:") throw Error("HTTPS site required");
    const result = await deliver({
      site: site.origin,
      from: required("REMINDER_FROM"),
      apiKey: required("RESEND_API_KEY"),
      url: required("SUPABASE_URL"),
      serviceKey: required("SUPABASE_SERVICE_ROLE_KEY"),
    });
    return Response.json(result, { status: result.failed ? 502 : 200 });
  } catch {
    return new Response("Check reminder configuration and database access", {
      status: 500,
    });
  }
});
