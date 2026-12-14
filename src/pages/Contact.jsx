import React, { useMemo, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Home,
  LoaderCircle,
  MapPin,
  MessageSquareText,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Zap,
} from "lucide-react";

import { db } from "../firebase/firebase";
import { sendContactEmails } from "../utils/contactEmailService";

const INITIAL_FORM = {
  name: "",
  phone: "",
  email: "",
  service: "",
  state: "",
  city: "",
  pincode: "",
  residenceType: "",
  homeMonthlyBill: "",
  roofType: "",
  businessType: "",
  businessMonthlyBill: "",
  solarRequirement: "",
  interiorPropertyType: "",
  interiorScope: "",
  interiorArea: "",
  interiorBudget: "",
  projectTimeline: "",
  preferredContact: "WhatsApp",
  message: "",
  consent: false,
  website: "", // Honeypot field for basic bot filtering.
};

const inputClass =
  "mt-2 w-full rounded-xl border border-neutral-border bg-white px-4 py-3.5 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const labelClass =
  "block text-xs font-semibold text-brand-charcoal sm:text-sm";

const serviceOptions = [
  { value: "Residential Solar", label: "Residential Solar", note: "For your home or villa", icon: Home },
  { value: "Commercial Solar", label: "Commercial Solar", note: "For businesses and buildings", icon: Building2 },
  { value: "Industrial Solar", label: "Industrial Solar", note: "For factories and large facilities", icon: Zap },
  { value: "Interior Solutions", label: "Interior Solutions", note: "For homes and workspaces", icon: Sparkles },
  { value: "General Enquiry", label: "Something else", note: "Talk to our team", icon: MessageSquareText },
];

const states = [
  "Telangana",
  "Andhra Pradesh",
  "Puducherry",
  "Kerala",
  "Tamil Nadu",
  "Karnataka",
  "Maharashtra",
  "Other",
];

const homeBillOptions = [
  "Below ₹1,500",
  "₹1,500 – ₹2,500",
  "₹2,500 – ₹4,000",
  "₹4,000 – ₹8,000",
  "Above ₹8,000",
  "Not sure",
];

const businessBillOptions = [
  "Below ₹25,000",
  "₹25,000 – ₹50,000",
  "₹50,000 – ₹1 lakh",
  "₹1 lakh – ₹5 lakh",
  "Above ₹5 lakh",
  "Not sure",
];

const Field = ({ label, required = false, hint, children, className = "" }) => (
  <label className={`${labelClass} ${className}`}>
    {label} {required && <span className="text-brand-red">*</span>}
    {children}
    {hint && <span className="mt-1.5 block text-[11px] font-normal leading-5 text-neutral-muted">{hint}</span>}
  </label>
);

const SelectField = ({ value, onChange, options, placeholder, required = false, disabled = false }) => (
  <select
    value={value}
    onChange={onChange}
    required={required}
    disabled={disabled}
    className={`${inputClass} appearance-none disabled:cursor-not-allowed disabled:opacity-60`}
  >
    <option value="">{placeholder}</option>
    {options.map((option) => {
      const item = typeof option === "string" ? { value: option, label: option } : option;
      return <option key={item.value} value={item.value}>{item.label}</option>;
    })}
  </select>
);

const SectionHeading = ({ number, title, description }) => (
  <div className="mb-5 flex items-start gap-3">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 font-heading text-sm font-bold text-brand-gold">
      {number}
    </span>
    <div>
      <h3 className="font-heading text-lg font-bold text-brand-charcoal sm:text-xl">{title}</h3>
      {description && <p className="mt-1 text-xs leading-5 text-neutral-muted">{description}</p>}
    </div>
  </div>
);

const buildProjectSummary = (form) => {
  const lines = [
    `Project location: ${[form.city, form.state, form.pincode].filter(Boolean).join(", ") || "Not provided"}`,
  ];

  if (form.service === "Residential Solar") {
    lines.push(`Property type: ${form.residenceType || "Not provided"}`);
    lines.push(`Average monthly electricity bill: ${form.homeMonthlyBill || "Not provided"}`);
    lines.push(`Roof type: ${form.roofType || "Not sure"}`);
  }

  if (form.service === "Commercial Solar" || form.service === "Industrial Solar") {
    lines.push(`Facility type: ${form.businessType || "Not provided"}`);
    lines.push(`Average monthly electricity bill: ${form.businessMonthlyBill || "Not provided"}`);
    lines.push(`Solar requirement: ${form.solarRequirement || "Not provided"}`);
  }

  if (form.service === "Interior Solutions") {
    lines.push(`Property type: ${form.interiorPropertyType || "Not provided"}`);
    lines.push(`Interior scope: ${form.interiorScope || "Not provided"}`);
    lines.push(`Approximate area: ${form.interiorArea || "Not provided"}`);
    lines.push(`Estimated budget: ${form.interiorBudget || "Not provided"}`);
    lines.push(`Project timeline: ${form.projectTimeline || "Not provided"}`);
  }

  lines.push(`Preferred contact method: ${form.preferredContact || "Not specified"}`);
  if (form.message.trim()) lines.push(`Additional details: ${form.message.trim()}`);

  return lines.join("\n").slice(0, 1500);
};

const Contact = () => {
  const reduceMotion = useReducedMotion();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [emailWarning, setEmailWarning] = useState("");

  const isResidential = form.service === "Residential Solar";
  const isBusiness = ["Commercial Solar", "Industrial Solar"].includes(form.service);
  const isInterior = form.service === "Interior Solutions";

  const projectLabel = useMemo(() => {
    if (isResidential) return "Home solar details";
    if (isBusiness) return "Business solar details";
    if (isInterior) return "Interior project details";
    return "Project details";
  }, [isResidential, isBusiness, isInterior]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleServiceChange = (value) => {
    setForm((current) => ({
      ...current,
      service: value,
      residenceType: "",
      homeMonthlyBill: "",
      roofType: "",
      businessType: "",
      businessMonthlyBill: "",
      solarRequirement: "",
      interiorPropertyType: "",
      interiorScope: "",
      interiorArea: "",
      interiorBudget: "",
      projectTimeline: "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setEmailWarning("");

    // Ignore bot submissions that fill the hidden honeypot field.
    if (form.website.trim()) return;

    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      setError("Please enter a valid mobile number, including the country code if needed.");
      return;
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);

    try {
      const enquiry = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        service: form.service,
        message: buildProjectSummary(form),
      };

      // Keep the current Firestore document shape compatible with the published rules.
      await addDoc(collection(db, "contactLeads"), {
        ...enquiry,
        sourcePage: "/contact",
        status: "new",
        createdAt: serverTimestamp(),
      });

      // EmailJS sends the business notification and customer acknowledgement.
      const emailResult = await sendContactEmails({
        ...enquiry,
        sourcePage: "Contact Page",
      });

      setEmailWarning(emailResult.warning || "");
      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch (submitError) {
      console.error("Contact page enquiry submission failed:", submitError);
      setError("We couldn't submit your enquiry right now. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setError("");
    setEmailWarning("");
    setForm(INITIAL_FORM);
  };

  return (
    <main className="min-h-screen bg-brand-offwhite">
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-brand-charcoal text-neutral-white">
        <div className="pointer-events-none absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-brand-gold/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-0 -z-10 h-96 w-96 rounded-full bg-brand-gold/10 blur-3xl" />
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-14 pt-14 sm:px-8 sm:pb-16 sm:pt-16 lg:grid-cols-[1fr_auto] lg:items-end lg:px-12 lg:pb-20 lg:pt-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.55 }}
            className="max-w-3xl"
          >
            <p className="mb-5 inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold sm:text-xs">
              <span className="h-px w-9 bg-brand-gold" />
              OCTA8 SPACES · Start a conversation
            </p>
            <h1 className="font-heading text-4xl font-bold leading-[1.08] tracking-tight text-neutral-white sm:text-5xl lg:text-6xl">
              Let's understand
              <span className="block text-brand-gold">what you have in mind.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-neutral-white/70 sm:text-base sm:leading-8">
              A few details help us connect you with the right team and prepare a more useful first conversation — whether you're planning solar for a property or shaping an interior space.
            </p>
          </motion.div>

          <div className="flex flex-wrap gap-3 lg:justify-end">
            <div className="rounded-xl border border-neutral-white/10 bg-neutral-white/[0.06] px-4 py-3 backdrop-blur-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-white/50">01</p>
              <p className="mt-1 text-xs font-semibold text-neutral-white">Project details</p>
            </div>
            <div className="rounded-xl border border-neutral-white/10 bg-neutral-white/[0.06] px-4 py-3 backdrop-blur-sm">
              <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-white/50">02</p>
              <p className="mt-1 text-xs font-semibold text-neutral-white">Your contact</p>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="mx-auto grid max-w-[1440px] items-start gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12 lg:px-12 lg:py-16">
        {/* LEFT INFORMATION */}
        <aside className="space-y-7 lg:sticky lg:top-28">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold sm:text-xs">A good starting point</p>
            <h2 className="mt-3 max-w-md font-heading text-2xl font-bold leading-tight text-brand-charcoal sm:text-3xl">
              The right solution starts with the right questions.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-neutral-muted">
              Tell us a little about your space, energy use or design goals. You don't need to know every technical detail — choose “Not sure” wherever you need guidance.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex gap-4 rounded-2xl border border-neutral-border bg-white p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold"><Sun size={21} /></span>
              <div>
                <h3 className="text-sm font-bold text-brand-charcoal">Solar for homes & businesses</h3>
                <p className="mt-1 text-xs leading-5 text-neutral-muted">Share your location and electricity usage so we can understand the requirement.</p>
              </div>
            </div>
            <div className="flex gap-4 rounded-2xl border border-neutral-border bg-white p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold"><Sparkles size={21} /></span>
              <div>
                <h3 className="text-sm font-bold text-brand-charcoal">Interiors that fit your space</h3>
                <p className="mt-1 text-xs leading-5 text-neutral-muted">Let us know the property type, areas to work on and your expected timeline.</p>
              </div>
            </div>
            <div className="flex gap-4 rounded-2xl border border-neutral-border bg-white p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold"><MapPin size={21} /></span>
              <div>
                <h3 className="text-sm font-bold text-brand-charcoal">Location-aware guidance</h3>
                <p className="mt-1 text-xs leading-5 text-neutral-muted">Your city and PIN code help us understand where the project is planned.</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-brand-charcoal p-5 text-neutral-white sm:p-6">
            <div className="flex items-center gap-2 text-brand-gold">
              <ShieldCheck size={18} />
              <span className="text-xs font-bold uppercase tracking-[0.16em]">Your details stay private</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-neutral-white/70">
              We use the information you share to understand and respond to this enquiry. You can leave optional project details blank.
            </p>
          </div>

          <div className="rounded-2xl border border-brand-gold/25 bg-brand-gold/10 p-5">
            <div className="flex items-center gap-2 text-brand-charcoal">
              <MessageSquareText size={18} className="text-brand-gold" />
              <span className="text-xs font-bold uppercase tracking-[0.16em]">Need a quick callback?</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-neutral-muted">
              Use the separate “Let's Talk” button for a shorter callback request.
            </p>
          </div>
        </aside>

        {/* FORM CARD */}
        <div className="overflow-hidden rounded-3xl border border-neutral-border bg-white shadow-[0_18px_60px_rgba(27,23,25,0.07)]">
          <div className="border-b border-neutral-border px-5 py-6 sm:px-8 sm:py-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold sm:text-xs">Project enquiry</p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
              {submitted ? "Thank you for reaching out." : "Tell us a little more."}
            </h2>
            <p className="mt-2 text-xs leading-6 text-neutral-muted sm:text-sm">
              {submitted ? "Your enquiry has been recorded. Our team can follow up using the details you shared." : "Fields marked with * are required. The questions below change based on the service you select."}
            </p>
          </div>

          {submitted ? (
            <div className="flex min-h-[460px] flex-col items-center justify-center px-6 py-12 text-center sm:px-10">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><CheckCircle2 size={34} /></span>
              <h3 className="mt-6 font-heading text-2xl font-bold text-brand-charcoal">Enquiry received</h3>
              <p className="mt-3 max-w-md text-sm leading-7 text-neutral-muted">Thank you. The OCTA8 SPACES team has received your project details.</p>
              {emailWarning && <p role="status" className="mt-4 max-w-lg rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-left text-xs leading-5 text-amber-900">{emailWarning}</p>}
              <button type="button" onClick={resetForm} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl border border-neutral-border px-5 py-3 text-sm font-semibold text-brand-charcoal transition hover:border-brand-gold hover:bg-brand-gold/5">
                Send another enquiry <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8 px-5 py-6 sm:px-8 sm:py-8">
              {/* Honeypot: invisible to real visitors. */}
              <div className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field empty</label>
                <input id="contact-website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => updateField("website", event.target.value)} />
              </div>

              {/* STEP 1: SERVICE */}
              <section>
                <SectionHeading number="01" title="What can we help you with?" description="Choose the service that best matches your requirement." />
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {serviceOptions.map((option) => {
                    const Icon = option.icon;
                    const selected = form.service === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleServiceChange(option.value)}
                        aria-pressed={selected}
                        className={`flex min-h-[104px] items-start gap-3 rounded-2xl border p-4 text-left transition-all ${selected ? "border-brand-gold bg-brand-gold/10 ring-2 ring-brand-gold/15" : "border-neutral-border bg-white hover:border-brand-gold/60 hover:bg-brand-offwhite"}`}
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-brand-gold text-brand-charcoal" : "bg-brand-offwhite text-brand-gold"}`}><Icon size={19} /></span>
                        <span className="min-w-0">
                          <span className="block text-xs font-bold text-brand-charcoal">{option.label}</span>
                          <span className="mt-1 block text-[11px] leading-4 text-neutral-muted">{option.note}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <input type="text" value={form.service} required readOnly tabIndex={-1} aria-hidden="true" className="pointer-events-none absolute h-px w-px opacity-0" />
              </section>

              {/* STEP 2: CONDITIONAL PROJECT DETAILS */}
              <section className="border-t border-neutral-border pt-7">
                <SectionHeading number="02" title={projectLabel} description="A few project details help us prepare a more relevant conversation." />

                {!form.service && (
                  <div className="rounded-xl border border-dashed border-neutral-border bg-brand-offwhite/70 px-4 py-5 text-sm text-neutral-muted">
                    Select a service above to see the questions relevant to your project.
                  </div>
                )}

                {isResidential && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="What type of home is this?" required>
                      <SelectField value={form.residenceType} onChange={(e) => updateField("residenceType", e.target.value)} required options={["Independent house", "Villa", "Apartment", "Other"]} placeholder="Select home type" />
                    </Field>
                    <Field label="Average monthly electricity bill" required hint="An approximate range is enough.">
                      <SelectField value={form.homeMonthlyBill} onChange={(e) => updateField("homeMonthlyBill", e.target.value)} required options={homeBillOptions} placeholder="Select monthly bill" />
                    </Field>
                    <Field label="What is your roof type?" hint="Choose “Not sure” if you are unsure.">
                      <SelectField value={form.roofType} onChange={(e) => updateField("roofType", e.target.value)} options={["RCC / Concrete roof", "Metal sheet roof", "Tile roof", "Other", "Not sure"]} placeholder="Select roof type" />
                    </Field>
                  </div>
                )}

                {isBusiness && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Type of facility" required>
                      <SelectField value={form.businessType} onChange={(e) => updateField("businessType", e.target.value)} required options={["Office / Commercial building", "Factory / Manufacturing", "Warehouse", "Hotel / Hospitality", "Hospital / School / Institution", "Housing society", "Other"]} placeholder="Select facility type" />
                    </Field>
                    <Field label="Average monthly electricity bill" required>
                      <SelectField value={form.businessMonthlyBill} onChange={(e) => updateField("businessMonthlyBill", e.target.value)} required options={businessBillOptions} placeholder="Select monthly bill" />
                    </Field>
                    <Field label="What are you planning?" className="sm:col-span-2">
                      <SelectField value={form.solarRequirement} onChange={(e) => updateField("solarRequirement", e.target.value)} options={["Rooftop solar", "Ground-mounted solar", "Solar car park", "Battery storage", "Multiple solutions", "Not sure yet"]} placeholder="Select project requirement" />
                    </Field>
                  </div>
                )}

                {isInterior && (
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="What type of space is it?" required>
                      <SelectField value={form.interiorPropertyType} onChange={(e) => updateField("interiorPropertyType", e.target.value)} required options={["Apartment", "Independent house", "Villa", "Office", "Retail / Showroom", "Other commercial space"]} placeholder="Select property type" />
                    </Field>
                    <Field label="What would you like to design?" required>
                      <SelectField value={form.interiorScope} onChange={(e) => updateField("interiorScope", e.target.value)} required options={["Full home / Full property", "Kitchen", "Living room", "Bedroom", "Office / Commercial interiors", "Renovation / Remodelling", "Other"]} placeholder="Select project scope" />
                    </Field>
                    <Field label="Approximate built-up area">
                      <SelectField value={form.interiorArea} onChange={(e) => updateField("interiorArea", e.target.value)} options={["Below 1,000 sq. ft.", "1,000 – 2,000 sq. ft.", "2,000 – 3,500 sq. ft.", "3,500 – 5,000 sq. ft.", "Above 5,000 sq. ft.", "Not sure"]} placeholder="Select area" />
                    </Field>
                    <Field label="Estimated project budget">
                      <SelectField value={form.interiorBudget} onChange={(e) => updateField("interiorBudget", e.target.value)} options={["Below ₹5 lakh", "₹5 – 10 lakh", "₹10 – 20 lakh", "₹20 – 40 lakh", "Above ₹40 lakh", "Need guidance"]} placeholder="Select budget range" />
                    </Field>
                    <Field label="When are you planning to start?" className="sm:col-span-2">
                      <SelectField value={form.projectTimeline} onChange={(e) => updateField("projectTimeline", e.target.value)} options={["As soon as possible", "Within 1 – 3 months", "Within 3 – 6 months", "After 6 months", "Just exploring"]} placeholder="Select expected timeline" />
                    </Field>
                  </div>
                )}

                {form.service === "General Enquiry" && (
                  <p className="rounded-xl bg-brand-offwhite px-4 py-4 text-sm leading-6 text-neutral-muted">Share your question or requirement in the additional details field below. Our team will direct it to the right person.</p>
                )}
              </section>

              {/* STEP 3: LOCATION */}
              <section className="border-t border-neutral-border pt-7">
                <SectionHeading number="03" title="Where is your project located?" description="We use your location to understand service availability and project requirements." />
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label="State" required>
                    <SelectField value={form.state} onChange={(e) => updateField("state", e.target.value)} required options={states} placeholder="Select state" />
                  </Field>
                  <Field label="City / Town" required>
                    <input type="text" required minLength={2} maxLength={80} autoComplete="address-level2" value={form.city} onChange={(e) => updateField("city", e.target.value)} placeholder="Enter city" className={inputClass} />
                  </Field>
                  <Field label="PIN code" required>
                    <input type="text" required inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} autoComplete="postal-code" value={form.pincode} onChange={(e) => updateField("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit PIN" className={inputClass} />
                  </Field>
                </div>
              </section>

              {/* STEP 4: CONTACT DETAILS */}
              <section className="border-t border-neutral-border pt-7">
                <SectionHeading number="04" title="How can we reach you?" description="Share your contact details so our team can follow up about this enquiry." />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" required>
                    <input type="text" required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Your full name" className={inputClass} />
                  </Field>
                  <Field label="Mobile / WhatsApp number" required hint="Include country code if you are outside India.">
                    <input type="tel" required minLength={10} maxLength={20} autoComplete="tel" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="e.g. +91 98765 43210" className={inputClass} />
                  </Field>
                  <Field label="Email address" hint="Optional. Add it if you would like an email acknowledgement.">
                    <input type="email" maxLength={254} autoComplete="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="you@example.com" className={inputClass} />
                  </Field>
                  <Field label="Preferred way to contact you">
                    <SelectField value={form.preferredContact} onChange={(e) => updateField("preferredContact", e.target.value)} options={["WhatsApp", "Phone call", "Email"]} placeholder="Choose contact method" />
                  </Field>
                </div>
              </section>

              {/* ADDITIONAL MESSAGE */}
              <section className="border-t border-neutral-border pt-7">
                <SectionHeading number="05" title="Anything else we should know?" description="Add a little more context, if you have it. This is optional." />
                <Field label="Additional project details">
                  <textarea rows={4} maxLength={800} value={form.message} onChange={(e) => updateField("message", e.target.value)} placeholder="Tell us about your goals, site conditions, preferred appointment time or any questions..." className={`${inputClass} resize-y`} />
                </Field>
                <div className="mt-2 text-right text-[10px] text-neutral-muted">{form.message.length}/800 characters</div>
              </section>

              {error && <p role="alert" className="rounded-xl border border-brand-red/20 bg-brand-red/5 px-4 py-3 text-xs leading-5 text-brand-red">{error}</p>}

              <div className="border-t border-neutral-border pt-6">
                <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-neutral-muted">
                  <input type="checkbox" required checked={form.consent} onChange={(e) => updateField("consent", e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-brand-gold" />
                  <span>I agree that OCTA8 SPACES may contact me about this enquiry using the details I have provided. <span className="text-brand-red">*</span></span>
                </label>

                <button type="submit" disabled={submitting || !form.service} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-gold px-6 py-4 text-sm font-bold text-brand-charcoal shadow-sm transition hover:-translate-y-0.5 hover:bg-[#D9A34F] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-56">
                  {submitting ? <><LoaderCircle size={17} className="animate-spin" /> Sending enquiry...</> : <>Send project enquiry <Send size={16} /></>}
                </button>
                <p className="mt-3 flex items-center gap-2 text-[10px] leading-5 text-neutral-muted"><ShieldCheck size={13} className="shrink-0" /> Your details are used only to respond to your enquiry.</p>
              </div>
            </form>
          )}
        </div>
      </section>
    </main>
  );
};

export default Contact;
