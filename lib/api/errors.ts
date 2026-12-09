// Turns axios errors into what the UI shows, so components never read the server's error format.
import axios from "axios";
import type { ApiErrorBody } from "./types";

const errorBody = (e: unknown) =>
  axios.isAxiosError<ApiErrorBody>(e) ? e.response?.data?.error : undefined;

/** Server's error message, or a generic fallback for network errors. */
export const errorMessage = (e: unknown) =>
  errorBody(e)?.message ??
  (axios.isAxiosError(e) ? e.message : "Something went wrong");

/** Per-field messages from a VALIDATION_ERROR response, keyed by field name; {} otherwise. */
export function fieldErrors(e: unknown): Record<string, string> {
  const body = errorBody(e);
  if (body?.code !== "VALIDATION_ERROR" || !Array.isArray(body.details))
    return {};
  return Object.fromEntries(
    (body.details as { path: string; message: string }[]).map((d) => [
      // register-and-book nests its inputs; the form fields are named without it.
      d.path.replace(/^(account|booking)\./, ""),
      d.message,
    ]),
  );
}
