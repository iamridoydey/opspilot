export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/* Optional helper for success responses */
export function jsonSuccess<T>(data: T, status = 200) {
  return Response.json(data, { status });
}
