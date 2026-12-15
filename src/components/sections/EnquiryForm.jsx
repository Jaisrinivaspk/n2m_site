"use client";

import { useId, useState } from "react";
import { config } from "@/lib/content";
import { waLink, enquiryMsg } from "@/lib/format";
import Section from "@/components/ui/Section";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";

const FIELD =
  "w-full border border-line bg-void px-4 py-3 text-white placeholder:text-dim transition-colors focus:border-amber focus:outline-none";

/**
 * Declared at module scope on purpose. Defining it inside EnquiryForm would
 * make it a new component type on every render, so React would unmount and
 * remount each input whenever `errors` changed — losing focus and typed text
 * exactly when a validation message appears.
 */
function Field({ uid, errors, name, label, required, hint, children }) {
  const error = errors[name];
  return (
    <div className="grid gap-1.5">
      <label htmlFor={`${uid}-${name}`} className="spec text-mist">
        {label}
        {required && <span className="ml-1 text-brand">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-dim">{hint}</p>}
      <p className="min-h-4 text-xs text-brand-hot" role={error ? "alert" : undefined}>
        {error ?? ""}
      </p>
    </div>
  );
}

export default function EnquiryForm({ services, preselect = "" }) {
  const uid = useId();
  const [errors, setErrors] = useState({});

  const submit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    const next = {};

    if (!d.name?.trim()) next.name = "Please enter your name.";
    if ((d.phone ?? "").replace(/\D/g, "").length < 10)
      next.phone = "Enter a valid number with at least 10 digits.";
    if (!d.car?.trim()) next.car = "Tell us the car brand and model.";
    if (!d.service) next.service = "Choose the service you need.";

    setErrors(next);
    if (Object.keys(next).length) {
      // Move focus to the first problem so keyboard and screen-reader users
      // are not left guessing what failed.
      document.getElementById(`${uid}-${Object.keys(next)[0]}`)?.focus();
      return;
    }

    window.open(waLink(config, enquiryMsg(d)), "_blank", "noopener,noreferrer");
  };

  // Shared by every Field below. Spread rather than wrapped in a local
  // component, for the same remount reason described above.
  const fieldProps = { uid, errors };

  return (
    <Section id="enquire">
      <SectionTitle
        eyebrow="Enquiry"
        sub="This builds your message and opens WhatsApp with it ready to go. You press send. Nothing is submitted to or stored by this website."
      >
        Tell us about the car
      </SectionTitle>

      <Reveal variant="up">
        <form
          onSubmit={submit}
          noValidate
          className="grid gap-x-6 gap-y-2 border border-line bg-panel p-6 sm:grid-cols-2 sm:p-8"
        >
          <Field {...fieldProps} name="name" label="Your name" required>
            <input
              id={`${uid}-name`}
              name="name"
              autoComplete="name"
              className={FIELD}
              placeholder="Name"
              aria-invalid={Boolean(errors.name)}
            />
          </Field>

          <Field {...fieldProps} name="phone" label="WhatsApp number" required>
            <input
              id={`${uid}-phone`}
              name="phone"
              inputMode="tel"
              autoComplete="tel"
              className={FIELD}
              placeholder="98400 00000"
              aria-invalid={Boolean(errors.phone)}
            />
          </Field>

          <Field {...fieldProps} name="car" label="Car brand and model" required>
            <input
              id={`${uid}-car`}
              name="car"
              className={FIELD}
              placeholder="e.g. Hyundai Creta"
              aria-invalid={Boolean(errors.car)}
            />
          </Field>

          <Field {...fieldProps} name="year" label="Registration year" hint="Optional">
            <input
              id={`${uid}-year`}
              name="year"
              inputMode="numeric"
              className={FIELD}
              placeholder="2019"
            />
          </Field>

          <Field {...fieldProps} name="service" label="Service required" required>
            <select
              id={`${uid}-service`}
              name="service"
              defaultValue={preselect}
              className={FIELD}
              aria-invalid={Boolean(errors.service)}
            >
              <option value="">Select a service</option>
              {services.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
              <option value="Something else">Something else</option>
            </select>
          </Field>

          <Field {...fieldProps} name="date" label="Preferred date" hint="Optional — we will confirm availability">
            <input id={`${uid}-date`} type="date" name="date" className={FIELD} />
          </Field>

          <div className="sm:col-span-2">
            <Field {...fieldProps} name="msg" label="Anything else we should know?">
              <textarea
                id={`${uid}-msg`}
                name="msg"
                rows={4}
                className={FIELD}
                placeholder="Symptoms, noises, when it started, or what you want done."
              />
            </Field>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
            <button type="submit" className="btn btn-wa">
              <span>Open WhatsApp</span>
            </button>
            <p className="spec max-w-xs">Opens in a new tab with your message filled in</p>
          </div>
        </form>
      </Reveal>
    </Section>
  );
}
