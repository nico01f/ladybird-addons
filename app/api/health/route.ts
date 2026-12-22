import { loadRegistry } from "@/lib/registry";

export const dynamic = "force-static";

export function GET() {
  try {
    const extensions = loadRegistry();
    return Response.json({
      status: "ok",
      service: "ladybird-addons-portal",
      registry_entries: extensions.length,
      commit: process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
      checked_at: new Date().toISOString(),
    });
  } catch (error) {
    return Response.json(
      {
        status: "error",
        error: error instanceof Error ? error.message : "registry unavailable",
      },
      { status: 503 },
    );
  }
}
