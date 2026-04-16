import { auth } from "@/auth";
import { getDashboardData } from "@/lib/dashboard";
import { buildAuditPdf } from "@/lib/pdf";
import { parseMode, parseSource } from "@/lib/query";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return new Response("Authentication required", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const mode = parseMode(searchParams.get("mode") ?? undefined);
  const source = parseSource(searchParams.get("source") ?? undefined);
  const data = await getDashboardData({ mode, source, aiMode: "heuristic" });
  const pdfBytes = await buildAuditPdf(data);
  const body = Buffer.from(pdfBytes);

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="shortfundly-audit-${source}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
