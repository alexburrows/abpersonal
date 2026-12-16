export const PUBLIC_CONTACT_EMAIL = "hello@alexburrows.net";

export const BOOKING_TOPICS = [
  "Technical leadership / CTO",
  "Architecture & audit",
  "Drupal & migrations",
  "Enterprise delivery",
  "AI & LLM integration",
] as const;

export type BookingTopic = (typeof BOOKING_TOPICS)[number];

export const BOOKING_TIMELINES = [
  "Immediate",
  "This quarter",
  "Exploring",
] as const;

export type BookingTimeline = (typeof BOOKING_TIMELINES)[number];

export const BOOKING_FORMATS = [
  "20-minute call",
  "Email reply",
] as const;

export type BookingFormat = (typeof BOOKING_FORMATS)[number];

export function getExternalBookingUrl(): string | null {
  const url = import.meta.env.PUBLIC_BOOKING_URL?.trim();
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

export function openContactDrawer(topic?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("open-consultation-modal", {
      detail: topic ? { topic } : undefined,
    })
  );
}
