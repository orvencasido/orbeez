import { it, expect, vi } from "vitest";
import { deliver } from "../supabase/functions/daily-reminders/worker";
it.each([200, 429])(
  "acknowledges only accepted reminders (%i)",
  async (status) => {
    const send = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        Response.json([
          {
            recipient_id: "123",
            local_day: "2026-12-23",
            email: "learner@example.com",
            full_name: "Alex",
            courses: ["Docker"],
            objectives: ["Study volumes"],
          },
        ]),
      )
      .mockResolvedValueOnce(new Response("", { status }))
      .mockResolvedValueOnce(new Response());
    const result = await deliver(
      {
        site: "https://example.com",
        from: "study@example.com",
        apiKey: "test",
        serviceKey: "test",
        url: "https://example.com",
      },
      send,
    );
    expect(result.sent).toBe(status === 200 ? 1 : 0);
    expect(send).toHaveBeenCalledTimes(status === 200 ? 3 : 2);
    const email = send.mock.calls[1][1]!;
    expect(email.headers).toMatchObject({
      "Idempotency-Key": "study/123/2026-12-23",
    });
    expect(JSON.parse(String(email.body)).text).toContain(
      "https://example.com/settings",
    );
  },
);
