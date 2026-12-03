import React, { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  Save,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  LoaderCircle,
  RefreshCw,
  HelpCircle,
} from "lucide-react";

import { db } from "../../firebase/firebase";

const residentialFaqRef = doc(db, "residentialSolarPage", "faqs");

export const DEFAULT_RESIDENTIAL_FAQS = [
  {
    id: "faq-1",
    q: "How and when do I receive the PM Surya Ghar subsidy?",
    a: "The central subsidy (₹30,000 for 1 kW, ₹60,000 for 2 kW, and ₹78,000 for 3 kW or above) is credited directly to your bank account via Direct Bank Transfer (DBT) after DISCOM inspects and approves the net-metered installation. If you take a solar loan, it is adjusted against your loan account.",
  },
  {
    id: "faq-2",
    q: "Is the subsidy deducted from the upfront quotation?",
    a: "No. Under MNRE guidelines, the homeowner pays the registered vendor for the installation and receives the subsidy directly from the government via DBT after commissioning. We always show your system cost and expected subsidy separately for complete transparency.",
  },
  {
    id: "faq-3",
    q: "What happens if my roof has partial shade or limited space?",
    a: "During our free roof check, our engineer maps shadow-free area (roughly 100 sq. ft. per kW) and checks roof orientation. If space is tight, we recommend higher-wattage DCR modules or elevated structures to maximize usable area.",
  },
  {
    id: "faq-4",
    q: "Will my solar system work during a power cut?",
    a: "Standard On-Grid systems automatically shut down during a grid outage for line-worker safety (anti-islanding). If your area experiences frequent power cuts, we can configure a Hybrid Solar system with a lithium battery bank for automatic backup.",
  },
  {
    id: "faq-5",
    q: "What maintenance and warranty come with residential solar?",
    a: "Solar panels carry a 25-year performance warranty, and registered PM Surya Ghar installations include 5 years of free repair and maintenance support. Routine care is simply rinsing dust off the panels every 2–3 weeks.",
  },
];

const inputClass =
  "mt-1.5 w-full rounded-lg border border-neutral-border bg-neutral-white px-3.5 py-2.5 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/70 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-brand-charcoal";

const ResidentialFaqManager = () => {
  const [faqs, setFaqs] = useState(DEFAULT_RESIDENTIAL_FAQS);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadFaqs = async () => {
    setLoading(true);
    setError("");

    try {
      const snap = await getDoc(residentialFaqRef);
      if (snap.exists()) {
        const data = snap.data();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setFaqs(
            data.items.map((item, idx) => ({
              id: item.id || `faq-${idx + 1}`,
              q: item.q || "",
              a: item.a || "",
            }))
          );
        }
      }
    } catch (err) {
      console.error("ResidentialFaqManager load error:", err);
      setError("Could not load Residential FAQs from Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const handleUpdateFaq = (index, field, value) => {
    setFaqs((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleMove = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= faqs.length) return;

    setFaqs((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(index, 1);
      updated.splice(targetIndex, 0, moved);
      return updated;
    });
  };

  const handleRemoveFaq = (index) => {
    if (faqs.length <= 1) {
      setError("Keep at least one FAQ item.");
      return;
    }
    setError("");
    setFaqs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddFaq = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const q = newQuestion.trim();
    const a = newAnswer.trim();

    if (!q || !a) {
      setError("Please enter both a question and an answer before adding.");
      return;
    }

    setFaqs((prev) => [
      ...prev,
      {
        id: `faq-${Date.now()}`,
        q,
        a,
      },
    ]);

    setNewQuestion("");
    setNewAnswer("");
    setSuccess("FAQ added to the list. Click 'Save All Changes' to publish.");
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");

    const cleaned = faqs
      .map((item, idx) => ({
        id: item.id || `faq-${idx + 1}`,
        q: (item.q || "").trim(),
        a: (item.a || "").trim(),
      }))
      .filter((item) => item.q && item.a);

    if (cleaned.length === 0) {
      setError("Please keep at least one complete FAQ before saving.");
      return;
    }

    setSaving(true);

    try {
      await setDoc(
        residentialFaqRef,
        {
          items: cleaned,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setFaqs(cleaned);
      setSuccess("Residential Solar FAQs saved to Firestore.");
    } catch (err) {
      console.error("ResidentialFaqManager save error:", err);
      setError("Could not save FAQs. Check Firebase permissions.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-neutral-border bg-neutral-white p-12">
        <LoaderCircle className="animate-spin text-brand-gold" />
        <span className="ml-3 text-sm text-neutral-muted">
          Loading Residential FAQs...
        </span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
            Residential Solar Management
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">
            Residential FAQ Manager
          </h1>
          <p className="mt-1.5 text-sm text-neutral-muted">
            Add, edit, delete, or reorder homeowner FAQs shown on the Residential
            Solar page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadFaqs}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite hover:text-brand-charcoal"
          >
            <RefreshCw size={14} />
            Reload
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-gold px-5 py-2.5 text-xs font-bold text-brand-charcoal transition hover:bg-brand-charcoal hover:text-neutral-white disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="rounded-lg border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-sm text-brand-red">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg border border-neutral-border bg-brand-offwhite px-4 py-3 text-sm font-medium text-brand-charcoal">
          {success}
        </div>
      )}

      {/* ADD NEW FAQ FORM */}
      <form
        onSubmit={handleAddFaq}
        className="rounded-2xl border border-neutral-border bg-neutral-white p-6"
      >
        <div className="flex items-center gap-2 border-b border-neutral-border pb-3">
          <HelpCircle size={17} className="text-brand-gold" />
          <h2 className="font-heading text-base font-bold text-brand-charcoal">
            Add New FAQ
          </h2>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className={labelClass}>Question</label>
            <input
              type="text"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="e.g. How long does residential rooftop installation take?"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Answer</label>
            <textarea
              rows={3}
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="Write a clear, concise answer for homeowners..."
              className={inputClass}
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-charcoal px-5 py-2.5 text-xs font-semibold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal"
          >
            <Plus size={15} />
            Add FAQ to List
          </button>
        </div>
      </form>

      {/* EXISTING FAQS WITH REORDERING */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-brand-charcoal">
            Current FAQs ({faqs.length})
          </h2>
          <p className="text-xs text-neutral-muted">
            Use the arrows to change display order, then click Save All Changes.
          </p>
        </div>

        {faqs.map((faq, idx) => (
          <div
            key={faq.id || idx}
            className="rounded-2xl border border-neutral-border bg-neutral-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-border pb-3">
              <span className="inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-wider text-brand-gold">
                FAQ {String(idx + 1).padStart(2, "0")}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move FAQ up"
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-border bg-brand-offwhite px-2.5 py-1.5 text-xs font-semibold text-brand-charcoal transition hover:border-brand-gold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp size={14} />
                  Up
                </button>

                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === faqs.length - 1}
                  aria-label="Move FAQ down"
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-border bg-brand-offwhite px-2.5 py-1.5 text-xs font-semibold text-brand-charcoal transition hover:border-brand-gold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowDown size={14} />
                  Down
                </button>

                <button
                  type="button"
                  onClick={() => handleRemoveFaq(idx)}
                  aria-label="Delete FAQ"
                  className="inline-flex items-center gap-1 rounded-lg border border-brand-red/30 px-2.5 py-1.5 text-xs font-semibold text-brand-red transition hover:bg-brand-red/10"
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className={labelClass}>Question</label>
                <input
                  type="text"
                  value={faq.q}
                  onChange={(e) => handleUpdateFaq(idx, "q", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Answer</label>
                <textarea
                  rows={3}
                  value={faq.a}
                  onChange={(e) => handleUpdateFaq(idx, "a", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ResidentialFaqManager;