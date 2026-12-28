import { isAdminAuthorized, unauthorizedResponse } from "@/lib/admin-auth";
import { getActiveDeals, getActiveSponsor, pickTopDeals } from "@/lib/deals";
import { errorMessage, errorStack, logServerError } from "@/lib/errors";
import { renderWeeklyNewsletter } from "@/lib/newsletter-template";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();

  try {
    const [deals, sponsor] = await Promise.all([
      getActiveDeals(),
      getActiveSponsor(),
    ]);
    const preview = renderWeeklyNewsletter({
      deals: pickTopDeals(deals, 5),
      sponsor,
    });
    return Response.json(preview);
  } catch (error) {
    await logServerError(
      "/api/admin/newsletter-preview",
      errorMessage(error),
      errorStack(error),
    );
    return Response.json(
      { error: "Unable to render newsletter preview" },
      { status: 500 },
    );
  }
}
