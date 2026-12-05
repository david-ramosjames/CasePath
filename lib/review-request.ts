/** Ask Review Intelligence to queue a Slack approve card for a CasePath 5★ rating. */

export async function queueFiveStarReviewAsk(input: {
  caseNumber: string | null;
  clientName: string | null;
  clientPhone?: string | null;
  pagePath: string;
  pageLabel: string;
  stars: number;
}) {
  if (input.stars !== 5) return { ok: false as const, skipped: true as const, reason: "not_five_star" };
  const caseNumber = input.caseNumber?.trim() ?? "";
  if (!caseNumber) return { ok: false as const, skipped: true as const, reason: "no_client" };

  const origin = process.env.REVIEW_INTELLIGENCE_ORIGIN?.trim().replace(/\/$/, "") ?? "";
  const secret = process.env.CASEPATH_TOKEN_SECRET?.trim() ?? "";
  if (!origin || !secret) {
    console.warn("casepath five-star review skipped: REVIEW_INTELLIGENCE_ORIGIN or CASEPATH_TOKEN_SECRET missing");
    return { ok: false as const, skipped: true as const, reason: "not_configured" };
  }

  try {
    const response = await fetch(`${origin}/api/casepath-five-star`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        caseNumber,
        clientName: input.clientName,
        clientPhone: input.clientPhone,
        pagePath: input.pagePath,
        pageLabel: input.pageLabel,
        stars: input.stars,
      }),
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.warn("casepath five-star review", response.status);
      return { ok: false as const, reason: `http_${response.status}` };
    }
    return { ok: true as const, body: await response.json().catch(() => null) };
  } catch (error) {
    console.warn("casepath five-star review", error instanceof Error ? error.message : "request failed");
    return { ok: false as const, reason: "request_failed" };
  }
}
