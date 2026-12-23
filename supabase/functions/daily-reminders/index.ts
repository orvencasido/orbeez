import { deliver } from "./worker.ts";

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
