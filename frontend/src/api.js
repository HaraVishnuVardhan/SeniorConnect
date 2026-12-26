export const SESSION_KEY = "seniorconnect_session";

export async function api(path, options = {}) {
  const { token, ...requestOptions } = options;
  const response = await fetch(path, {
    ...requestOptions,
    headers: {
      ...(requestOptions.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...requestOptions.headers
    }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Something went wrong. Please try again.");
  return payload;
}

export function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function userYear(user) {
  const suffix = ["st", "nd", "rd", "th"][Math.min(user.studyYear, 4) - 1];
  return user.studyYear + suffix + " year · " + user.batchYear + " batch";
}
