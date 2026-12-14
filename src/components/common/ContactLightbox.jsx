import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  LoaderCircle,
  MessageCircle,
  X,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import { sendContactEmails } from "../../utils/contactEmailService";

const AUTO_OPEN_DELAY_MS = 30 * 1000;
const AUTO_OPEN_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const LAST_SHOWN_KEY = "octa8-contact-lightbox-last-shown";

const INITIAL_FORM = {
  name: "",
  phone: "",
  email: "",
  service: "",
  message: "",
  website: "", // Honeypot field for basic bot filtering.
};

const readStorageNumber = (key) => {
  try {
    return Number(window.localStorage.getItem(key) || 0);
  } catch {
    return 0;
  }
};

const writeStorageNumber = (key, value) => {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // The lightbox should still work when browser storage is unavailable.
  }
};

const ContactLightbox = () => {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [emailWarning, setEmailWarning] = useState("");

  const dialogRef = useRef(null);
  const autoTimerRef = useRef(null);

  const normalizedPath = location.pathname.replace(/\/+$/, "") || "/";
  const isAdminRoute = normalizedPath.startsWith("/admin");
  const isContactPage = normalizedPath === "/contact";

  const markAsShown = useCallback(() => {
    writeStorageNumber(LAST_SHOWN_KEY, Date.now());
  }, []);

  const openLightbox = useCallback(() => {
    if (isAdminRoute || isContactPage) return;

    if (autoTimerRef.current) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    markAsShown();
    setError("");
    setSubmitted(false);
    setIsOpen(true);
  }, [isAdminRoute, isContactPage, markAsShown]);

  const closeLightbox = useCallback(() => {
    markAsShown();
    setIsOpen(false);
    setError("");
  }, [markAsShown]);

  // Automatically open once, after 30 seconds, and not again for 7 days.
  // Time spent in a background tab does not count toward the delay.
  useEffect(() => {
    if (isAdminRoute || isContactPage) return undefined;

    const lastShownAt = readStorageNumber(LAST_SHOWN_KEY);
    const isWithinCooldown =
      lastShownAt > 0 && Date.now() - lastShownAt < AUTO_OPEN_COOLDOWN_MS;

    if (isWithinCooldown) return undefined;

    let remaining = AUTO_OPEN_DELAY_MS;
    let startedAt = 0;

    const startTimer = () => {
      if (document.visibilityState !== "visible" || autoTimerRef.current) {
        return;
      }

      startedAt = Date.now();
      autoTimerRef.current = window.setTimeout(() => {
        autoTimerRef.current = null;
        openLightbox();
      }, remaining);
    };

    const pauseTimer = () => {
      if (!autoTimerRef.current) return;

      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        pauseTimer();
      } else {
        startTimer();
      }
    };

    startTimer();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      pauseTimer();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isAdminRoute, isContactPage, openLightbox]);

  // Lock page scrolling and support Escape while the lightbox is open.
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        closeLightbox();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [isOpen, submitting, closeLightbox]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    // Silently ignore bot submissions that fill the hidden field.
    if (form.website.trim()) {
      setSubmitted(true);
      return;
    }

    const normalizedPhone = form.phone.replace(/[^\d]/g, "");
    if (normalizedPhone.length < 7 || normalizedPhone.length > 15) {
      setError("Enter a valid phone number, including the country code if needed.");
      return;
    }

    setSubmitting(true);

    try {
      const enquiry = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        service: form.service,
        message: form.message.trim(),
      };

      // Save the enquiry first so it is not lost if the email provider is unavailable.
      await addDoc(collection(db, "contactLeads"), {
        ...enquiry,
        sourcePage: location.pathname,
        status: "new",
        createdAt: serverTimestamp(),
      });

      const emailResult = await sendContactEmails({
        ...enquiry,
        sourcePage: `Quick Enquiry Lightbox - ${location.pathname}`,
      });

      setEmailWarning(emailResult.warning || "");
      setSubmitted(true);
      setForm(INITIAL_FORM);
      markAsShown();
    } catch (submitError) {
      console.error("Contact enquiry submission failed:", submitError);
      setError(
        "We couldn't send your enquiry just now. Please try again in a moment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {!isAdminRoute && !isContactPage && !isOpen && (
        <button
          type="button"
          onClick={openLightbox}
          className="fixed bottom-5 right-5 z-[80] inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-gold px-5 py-3 text-sm font-bold text-brand-charcoal shadow-xl shadow-brand-charcoal/20 transition hover:-translate-y-1 hover:bg-[#D9A34F] focus:outline-none focus:ring-4 focus:ring-brand-gold/30"
          aria-label="Open contact form"
        >
          <MessageCircle size={18} />
          Let's Talk
          <ArrowUpRight size={16} />
        </button>
      )}

      <AnimatePresence>
        {isOpen && !isAdminRoute && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-brand-charcoal/75 p-3 backdrop-blur-sm sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !submitting) {
                closeLightbox();
              }
            }}
          >
            <motion.section
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="contact-lightbox-title"
              aria-describedby="contact-lightbox-description"
              tabIndex={-1}
              className="relative my-auto grid w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-brand-offwhite shadow-2xl outline-none md:grid-cols-[0.85fr_1.15fr]"
              initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
            >
              <div className="relative flex flex-col justify-between overflow-hidden bg-brand-charcoal p-6 text-neutral-white sm:p-8 md:p-9">
                <div className="pointer-events-none absolute -right-24 -top-20 h-64 w-64 rounded-full bg-brand-gold/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-brand-gold/10 blur-3xl" />

                <div className="relative">
                  <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold">
                    OCTA8 SPACES · Get in touch
                  </p>
                  <h2
                    id="contact-lightbox-title"
                    className="font-heading text-3xl font-bold text-brand-gold tracking-tight sm:text-4xl"
                  >
                    Let's make your next space better.
                  </h2>
                  <p
                    id="contact-lightbox-description"
                    className="mt-5 max-w-sm text-sm leading-7 text-neutral-white/70"
                  >
                    Tell us what you're planning. Our team can understand your requirements and get back to you.
                  </p>
                </div>

                <div className="relative mt-10 border-t border-neutral-white/15 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-gold">
                    What we can help with
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {["Residential Solar", "Commercial Solar", "Industrial Solar", "Interiors"].map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-neutral-white/15 px-3 py-1.5 text-[11px] text-neutral-white/75"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                  <p className="mt-6 text-[11px] leading-5 text-neutral-white/45">
                    No pressure. Just a conversation about your project.
                  </p>
                </div>
              </div>

              <div className="relative p-5 sm:p-8 md:p-9">
                <button
                  type="button"
                  onClick={closeLightbox}
                  disabled={submitting}
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-border bg-white text-neutral-muted transition hover:border-brand-gold hover:text-brand-charcoal disabled:opacity-50"
                  aria-label="Close contact form"
                >
                  <X size={18} />
                </button>

                {submitted ? (
                  <div className="flex min-h-[420px] flex-col items-center justify-center px-2 py-10 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <CheckCircle2 size={34} />
                    </div>
                    <h3 className="mt-6 font-heading text-2xl font-bold text-brand-charcoal">
                      Thank you for reaching out!
                    </h3>
                    <p className="mt-3 max-w-sm text-sm leading-6 text-neutral-muted">
                      Your enquiry has been received. The OCTA8 SPACES team can now follow up with you.
                    </p>
                    {emailWarning && (
                      <p role="status" className="mt-4 max-w-sm rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-left text-xs leading-5 text-amber-900">
                        {emailWarning}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={closeLightbox}
                      className="mt-7 inline-flex h-11 items-center gap-2 rounded-md bg-brand-gold px-5 text-sm font-bold text-brand-charcoal transition hover:bg-[#D9A34F]"
                    >
                      Close
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-6 pr-10">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                        Start a conversation
                      </p>
                      <h3 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal">
                        Request a callback
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-neutral-muted">
                        Share a few details and we'll get in touch.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                        <label htmlFor="contact-website">Leave this field empty</label>
                        <input
                          id="contact-website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={form.website}
                          onChange={(event) => updateField("website", event.target.value)}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-xs font-semibold text-brand-charcoal">
                          Your name <span className="text-brand-red">*</span>
                          <input
                            type="text"
                            required
                            minLength={2}
                            maxLength={100}
                            autoComplete="name"
                            value={form.name}
                            onChange={(event) => updateField("name", event.target.value)}
                            placeholder="Enter your name"
                            className="mt-2 w-full rounded-lg border border-neutral-border bg-white px-3.5 py-3 text-sm font-normal text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                          />
                        </label>

                        <label className="block text-xs font-semibold text-brand-charcoal">
                          Phone number <span className="text-brand-red">*</span>
                          <input
                            type="tel"
                            required
                            minLength={7}
                            maxLength={20}
                            autoComplete="tel"
                            value={form.phone}
                            onChange={(event) => updateField("phone", event.target.value)}
                            placeholder="Your contact number"
                            className="mt-2 w-full rounded-lg border border-neutral-border bg-white px-3.5 py-3 text-sm font-normal text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                          />
                        </label>
                      </div>

                      <label className="block text-xs font-semibold text-brand-charcoal">
                        Email address <span className="font-normal text-neutral-muted">(optional)</span>
                        <input
                          type="email"
                          maxLength={254}
                          autoComplete="email"
                          value={form.email}
                          onChange={(event) => updateField("email", event.target.value)}
                          placeholder="you@example.com"
                          className="mt-2 w-full rounded-lg border border-neutral-border bg-white px-3.5 py-3 text-sm font-normal text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                        />
                      </label>

                      <label className="block text-xs font-semibold text-brand-charcoal">
                        What are you interested in? <span className="text-brand-red">*</span>
                        <select
                          required
                          value={form.service}
                          onChange={(event) => updateField("service", event.target.value)}
                          className="mt-2 w-full rounded-lg border border-neutral-border bg-white px-3.5 py-3 text-sm font-normal text-brand-charcoal outline-none transition focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                        >
                          <option value="">Select a service</option>
                          <option value="Residential Solar">Residential Solar</option>
                          <option value="Commercial Solar">Commercial Solar</option>
                          <option value="Industrial Solar">Industrial Solar</option>
                          <option value="Interior Solutions">Interior Solutions</option>
                          <option value="General Enquiry">General Enquiry</option>
                        </select>
                      </label>

                      <label className="block text-xs font-semibold text-brand-charcoal">
                        Tell us about your requirement <span className="font-normal text-neutral-muted">(optional)</span>
                        <textarea
                          rows={3}
                          maxLength={1500}
                          value={form.message}
                          onChange={(event) => updateField("message", event.target.value)}
                          placeholder="A few words about your project..."
                          className="mt-2 w-full resize-y rounded-lg border border-neutral-border bg-white px-3.5 py-3 text-sm font-normal text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                        />
                      </label>

                      {error && (
                        <p role="alert" className="rounded-lg border border-brand-red/20 bg-brand-red/5 px-3 py-2.5 text-xs leading-5 text-brand-red">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-gold px-5 py-3 text-sm font-bold text-brand-charcoal shadow-sm transition hover:bg-[#D9A34F] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <LoaderCircle size={17} className="animate-spin" />
                            Sending enquiry...
                          </>
                        ) : (
                          <>
                            Send Enquiry
                            <ArrowUpRight size={17} />
                          </>
                        )}
                      </button>

                      <p className="text-center text-[10px] leading-4 text-neutral-muted">
                        By submitting, you agree that OCTA8 SPACES may contact you about this enquiry.
                      </p>
                    </form>
                  </>
                )}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ContactLightbox;
