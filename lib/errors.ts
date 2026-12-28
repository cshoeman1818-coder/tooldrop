import { hasDatabase, query } from "@/lib/db";

export async function logServerError(
  route: string,
  message: string,
  stack?: string,
): Promise<void> {
  console.error(`[${route}] ${message}`, stack ?? "");
  if (!hasDatabase()) return;
  try {
    await query(
      "INSERT INTO errors (route, message, stack) VALUES ($1, $2, $3)",
      [route, message.slice(0, 2000), stack?.slice(0, 8000) ?? null],
    );
  } catch (error) {
    console.error("Failed to persist server error", error);
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

export function errorStack(error: unknown): string | undefined {
  return error instanceof Error ? error.stack : undefined;
}
