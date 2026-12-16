import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { prefersReducedMotion } from "@/lib/motion";
import {
  BOOKING_FORMATS,
  BOOKING_TIMELINES,
  BOOKING_TOPICS,
  getExternalBookingUrl,
  PUBLIC_CONTACT_EMAIL,
  type BookingFormat,
} from "@/lib/booking";
import {
  faTimes,
  faCheckCircle,
  faTriangleExclamation,
  faCopy,
  faCheck,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons";

type FormState = {
  name: string;
  email: string;
  company: string;
  topic: string;
  timeline: string;
  preferredFormat: BookingFormat;
  message: string;
};

const initialFormState: FormState = {
  name: "",
  email: "",
  company: "",
  topic: "",
  timeline: "",
  preferredFormat: "20-minute call",
  message: "",
};

const TOPIC_PLACEHOLDERS: Record<string, string> = {
  "Technical leadership / CTO":
    "Team size, current technical challenges, and the support you need...",
  "Architecture & audit":
    "Platform overview, scaling or reliability concerns, and target timeframe...",
  "Drupal & migrations":
    "Current Drupal or CMS version, hosting setup, and key deadlines...",
  "Enterprise delivery":
    "Scope, existing stack, and what needs to be delivered...",
  "AI & LLM integration":
    "The workflow or data problem you want to solve, preferred models (Gemini, OpenAI, Ollama), and security constraints...",
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

export default function BookMeModal() {
  const externalBookingUrl = getExternalBookingUrl();

  const [isVisible, setIsVisible] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"message" | "calendar">("message");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [formData, setFormData] = useState<FormState>(initialFormState);
  const panelRef = useRef<HTMLElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(prefersReducedMotion());
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showDrawer = useCallback((topic?: string) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setActiveTab("message");
    if (topic) {
      setFormData((prev) => ({ ...prev, topic }));
    }
    setIsVisible(true);
    requestAnimationFrame(() => setIsOpen(true));
  }, []);

  const hideDrawer = useCallback(() => {
    setIsOpen(false);
    const delay = prefersReducedMotion() ? 200 : 300;
    closeTimerRef.current = window.setTimeout(() => {
      setIsVisible(false);
      setIsSubmitted(false);
      setIsSubmitting(false);
      setCopiedEmail(false);
      setErrorMessage(null);
      setHoneypot("");
      setFormData(initialFormState);
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
      closeTimerRef.current = null;
    }, delay);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        hideDrawer();
        return;
      }

      if (event.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isVisible, hideDrawer]);

  useLayoutEffect(() => {
    if (!isVisible) return;

    const panel = panelRef.current;
    const overlay = overlayRef.current;
    if (!panel || !overlay) return;

    if (prefersReducedMotion()) {
      gsap.set([panel, overlay], { clearProps: "all" });
      return;
    }

    gsap.killTweensOf([panel, overlay]);

    if (isOpen) {
      gsap.set(panel, { xPercent: 100 });
      gsap.set(overlay, { opacity: 0 });
      gsap
        .timeline()
        .to(overlay, { opacity: 1, duration: 0.22, ease: "power2.out" })
        .to(panel, { xPercent: 0, duration: 0.32, ease: "power2.out" }, 0);
    } else {
      gsap
        .timeline()
        .to(panel, { xPercent: 100, duration: 0.26, ease: "power2.in" })
        .to(overlay, { opacity: 0, duration: 0.2, ease: "power2.in" }, 0.06);
    }
  }, [isVisible, isOpen]);

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const detail = (event as CustomEvent<{ topic?: string } | undefined>).detail;
      showDrawer(detail?.topic);
    };
    window.addEventListener("open-consultation-modal", handleOpen);
    return () =>
      window.removeEventListener("open-consultation-modal", handleOpen);
  }, [showDrawer]);

  useEffect(() => {
    const handleTriggerClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>(
        "[data-open-contact]"
      );
      if (target) {
        event.preventDefault();
        const topic = target.getAttribute("data-contact-topic") ?? undefined;
        showDrawer(topic);
      }
    };

    document.addEventListener("click", handleTriggerClick);
    return () => document.removeEventListener("click", handleTriggerClick);
  }, [showDrawer]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PUBLIC_CONTACT_EMAIL);
      setCopiedEmail(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedEmail(false);
        copyTimerRef.current = null;
      }, 2500);
    } catch {
      // Clipboard API unavailable; mailto link remains available
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (honeypot) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          honeypot,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "Form submission failed"
        );
      }

      setIsSubmitted(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong sending your message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const toggleSelection = (field: "topic" | "timeline", value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field] === value ? "" : value,
    }));
  };

  const inputClasses =
    "w-full border-b border-border bg-transparent py-2 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted focus:border-accent";

  const chipClass = (active: boolean) =>
    [
      "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
      active
        ? "border-heading bg-heading text-background"
        : "border-border bg-transparent text-text-secondary hover:border-heading hover:text-heading",
    ].join(" ");

  const messagePlaceholder =
    TOPIC_PLACEHOLDERS[formData.topic] ??
    "A brief summary of your project or enquiry...";

  return (
    <>
      {isVisible && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            ref={overlayRef}
            className={`absolute inset-0 bg-inverse/80 ${
              reducedMotion
                ? `transition-opacity duration-200 ease-out ${isOpen ? "opacity-100" : "opacity-0"}`
                : ""
            }`}
            onClick={hideDrawer}
            aria-hidden="true"
          />

          <aside
            ref={panelRef}
            className={`relative z-10 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border bg-surface-raised ${
              reducedMotion
                ? `transition-transform duration-200 ease-out ${isOpen ? "translate-x-0" : "translate-x-full"}`
                : ""
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="consultation-drawer-title"
          >
            <div className="flex items-start justify-between border-b border-border px-6 py-5">
              <div>
                <h2
                  id="consultation-drawer-title"
                  className="text-lg font-semibold text-foreground"
                >
                  Get in touch
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Replies within 1 working day · Hampshire, UK &amp; remote
                </p>
              </div>
              <button
                type="button"
                onClick={hideDrawer}
                className="rounded p-1 text-text-muted hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                aria-label="Close form"
              >
                <FontAwesomeIcon icon={faTimes} className="h-4 w-4" />
              </button>
            </div>

            {externalBookingUrl && !isSubmitted && (
              <div
                className="grid grid-cols-2 border-b border-border px-6"
                role="tablist"
                aria-label="Contact options"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "message"}
                  onClick={() => setActiveTab("message")}
                  className={`border-b-2 py-3 text-xs font-semibold tracking-wide uppercase transition-colors ${
                    activeTab === "message"
                      ? "border-heading text-heading"
                      : "border-transparent text-text-muted hover:text-heading"
                  }`}
                >
                  Send enquiry
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "calendar"}
                  onClick={() => setActiveTab("calendar")}
                  className={`border-b-2 py-3 text-xs font-semibold tracking-wide uppercase transition-colors ${
                    activeTab === "calendar"
                      ? "border-heading text-heading"
                      : "border-transparent text-text-muted hover:text-heading"
                  }`}
                >
                  Book a 20-minute call
                </button>
              </div>
            )}

            <div className="flex-1 px-6 py-6">
              {isSubmitted ? (
                <div className="py-6" aria-live="polite">
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="h-6 w-6 text-emerald-600"
                  />
                  <h3 className="mt-3 text-base font-semibold text-text-primary">
                    {formData.preferredFormat === "20-minute call"
                      ? "Call request received"
                      : "Message sent"}
                  </h3>
                  <p className="mt-1.5 text-sm text-text-secondary">
                    Thank you{formData.name ? `, ${formData.name}` : ""}. I will
                    reply within one working day
                    {formData.preferredFormat === "20-minute call"
                      ? " with suggested times for a 20-minute call."
                      : "."}
                  </p>
                  {externalBookingUrl && (
                    <a
                      href={externalBookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary mt-5 w-full"
                    >
                      Or pick a time directly
                      <FontAwesomeIcon
                        icon={faArrowUpRightFromSquare}
                        className="h-3.5 w-3.5"
                      />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={hideDrawer}
                    className="btn btn-primary mt-3 w-full"
                  >
                    Done
                  </button>
                </div>
              ) : activeTab === "calendar" && externalBookingUrl ? (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-base font-semibold text-heading">
                      20-minute introductory call
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                      A focused conversation to cover your platform goals,
                      constraints, and whether we are a good fit to work
                      together.
                    </p>
                  </div>

                  <ul className="space-y-2 border-y border-border py-4 text-sm text-text-secondary">
                    <li>1. Context on your architecture or delivery challenge</li>
                    <li>2. Scope, timeline, and engagement options</li>
                    <li>3. Clear next steps with no sales pitch</li>
                  </ul>

                  <a
                    href={externalBookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary w-full"
                  >
                    Choose a time slot
                    <FontAwesomeIcon
                      icon={faArrowUpRightFromSquare}
                      className="h-3.5 w-3.5"
                    />
                  </a>

                  <button
                    type="button"
                    onClick={() => setActiveTab("message")}
                    className="btn btn-secondary w-full"
                  >
                    Send a written summary instead
                  </button>
                </div>
              ) : (
                <>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="hidden" aria-hidden="true">
                      <label>
                        Do not fill this in:
                        <input
                          name="bot-field"
                          value={honeypot}
                          onChange={(event) => setHoneypot(event.target.value)}
                          tabIndex={-1}
                          autoComplete="off"
                        />
                      </label>
                    </div>

                    <fieldset>
                      <legend className="mb-2 block text-xs text-text-muted">
                        How can I help?{" "}
                        <span className="opacity-75">(optional)</span>
                      </legend>
                      <div className="flex flex-wrap gap-1.5">
                        {BOOKING_TOPICS.map((topic) => (
                          <button
                            key={topic}
                            type="button"
                            aria-pressed={formData.topic === topic}
                            onClick={() => toggleSelection("topic", topic)}
                            className={chipClass(formData.topic === topic)}
                          >
                            {topic}
                          </button>
                        ))}
                      </div>
                    </fieldset>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="name"
                          className="mb-1 block text-xs text-text-muted"
                        >
                          Name
                        </label>
                        <input
                          ref={nameInputRef}
                          type="text"
                          id="name"
                          name="name"
                          required
                          autoComplete="name"
                          value={formData.name}
                          onChange={handleChange}
                          className={inputClasses}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="mb-1 block text-xs text-text-muted"
                        >
                          Email
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          required
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={inputClasses}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="company"
                        className="mb-1 block text-xs text-text-muted"
                      >
                        Company or organisation{" "}
                        <span className="opacity-75">(optional)</span>
                      </label>
                      <input
                        type="text"
                        id="company"
                        name="company"
                        autoComplete="organization"
                        value={formData.company}
                        onChange={handleChange}
                        className={inputClasses}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <fieldset>
                        <legend className="mb-2 block text-xs text-text-muted">
                          Preferred next step
                        </legend>
                        <div className="flex flex-wrap gap-1.5">
                          {BOOKING_FORMATS.map((format) => (
                            <button
                              key={format}
                              type="button"
                              aria-pressed={formData.preferredFormat === format}
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  preferredFormat: format,
                                }))
                              }
                              className={chipClass(
                                formData.preferredFormat === format
                              )}
                            >
                              {format}
                            </button>
                          ))}
                        </div>
                      </fieldset>

                      <fieldset>
                        <legend className="mb-2 block text-xs text-text-muted">
                          Timeline <span className="opacity-75">(optional)</span>
                        </legend>
                        <div className="flex flex-wrap gap-1.5">
                          {BOOKING_TIMELINES.map((timeline) => (
                            <button
                              key={timeline}
                              type="button"
                              aria-pressed={formData.timeline === timeline}
                              onClick={() =>
                                toggleSelection("timeline", timeline)
                              }
                              className={chipClass(
                                formData.timeline === timeline
                              )}
                            >
                              {timeline}
                            </button>
                          ))}
                        </div>
                      </fieldset>
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="mb-1 block text-xs text-text-muted"
                      >
                        Project or context
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        required
                        rows={4}
                        value={formData.message}
                        onChange={handleChange}
                        className={`${inputClasses} resize-none`}
                        placeholder={messagePlaceholder}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting
                        ? "Sending..."
                        : formData.preferredFormat === "20-minute call"
                          ? "Request a 20-minute call"
                          : "Send message"}
                    </button>
                  </form>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="mt-4 flex items-center gap-2 text-sm text-red-600"
                    >
                      <FontAwesomeIcon
                        icon={faTriangleExclamation}
                        className="h-3.5 w-3.5 shrink-0"
                      />
                      {errorMessage}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border px-6 py-4 text-xs text-text-muted">
              <a
                href={`mailto:${PUBLIC_CONTACT_EMAIL}`}
                className="font-mono text-text-secondary underline underline-offset-2 hover:text-heading"
              >
                {PUBLIC_CONTACT_EMAIL}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-border px-2.5 py-1 font-medium text-text-secondary transition-colors hover:border-heading hover:text-heading"
                aria-live="polite"
              >
                <FontAwesomeIcon
                  icon={copiedEmail ? faCheck : faCopy}
                  className="h-3 w-3"
                />
                {copiedEmail ? "Copied" : "Copy email"}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
