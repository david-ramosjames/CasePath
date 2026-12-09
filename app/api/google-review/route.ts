import { NextResponse } from "next/server";
import { notifyGoogleReviewClick } from "@/lib/slack-feedback";
import { cleanPagePath, isPreviewCrawler, readVisitToken, resolveVisit } from "@/lib/visit";

const GOOGLE_REVIEW_URL = "https://g.page/r/CRG6vN2zVDKbEBM/review";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const path = cleanPagePath(url.searchParams.get("path")) || "/";
  const label = (url.searchParams.get("label") || path).trim().slice(0, 180);
  const token = await readVisitToken(url.searchParams.get("token"));
  const ua = request.headers.get("user-agent");

  if (!isPreviewCrawler(ua)) {
    try {
      const visit = await resolveVisit(token);
      await notifyGoogleReviewClick({
        pageLabel: label,
        pagePath: path,
        clientName: visit?.clientName ?? null,
        caseNumber: visit?.caseNumber ?? null,
      });
    } catch (error) {
      console.warn("google review click notify", error instanceof Error ? error.message : "failed");
    }
  }

  return NextResponse.redirect(GOOGLE_REVIEW_URL, 302);
}