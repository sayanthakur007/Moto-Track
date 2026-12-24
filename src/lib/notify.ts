type Kind = "success" | "info" | "warning" | "error";

/** Shows a toast. The library behind it is fetched with the first one, or a moment after the page. */
function show(kind: Kind, title: string, description?: string, duration?: number) {
  void import("sonner").then(({ toast }) => toast[kind](title, { description, duration }));
}

export const notify = {
  success: (title: string, description?: string) => show("success", title, description),
  info: (title: string, description?: string) => show("info", title, description, 10_000),
  warning: (title: string, description?: string) => show("warning", title, description),
  error: (title: string, description?: string) => show("error", title, description),
};

/** Supabase returns its errors as plain objects, so `instanceof Error` would miss their message. */
export function reasonFor(error: unknown): string {
  const message = typeof error === "object" && error !== null && "message" in error ? error.message : null;
  return typeof message === "string" && message ? message : "Check your connection and try again.";
}

/** Error handler for saves and deletes: says what did not happen, then why. */
export const notifyFailure = (title: string) => (error: unknown) => {
  notify.error(title, reasonFor(error));
};
