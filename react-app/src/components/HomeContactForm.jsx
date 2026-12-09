import { useEffect, useRef, useState } from "react";
import { ApiRequestError, requestJson } from "../lib/api-client.js";
import "./HomeContactForm.css";

const limits = { name: 120, email: 254, message: 2000 };

function validationErrors({ name, email, message, consent }, emailTypeMismatch) {
  const errors = {};
  if (name.length < 2) errors.name = "Enter at least 2 characters for your name.";
  if (emailTypeMismatch || !/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email address.";
  if (message.length < 10) errors.message = "Write at least 10 characters.";
  if (!consent) errors.consent = "Confirm that Reggie may use your details to reply.";
  return errors;
}

function failureMessage(error) {
  if (error instanceof ApiRequestError) {
    if (error.status === 429) return "Too many messages were sent recently. Wait a few minutes before trying again.";
    if ([404, 405, 503].includes(error.status)) return "The contact inbox is unavailable here. Please use the direct email link below.";
    if (error.status === 0) return "The request timed out. Try again or use the direct email link below.";
    return "Your message couldn’t be sent. Try again or use the direct email link below.";
  }
  return "Couldn’t reach the contact inbox. Check your connection or use the direct email link below.";
}

export default function HomeContactForm({ emailHref }) {
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const formRef = useRef(null);
  const focusFieldRef = useRef(null);
  const requestRef = useRef(null);
  const retryRef = useRef(null);
  const pending = status?.type === "pending";

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (!focusFieldRef.current) return;
    formRef.current?.elements.namedItem(focusFieldRef.current)?.focus();
    focusFieldRef.current = null;
  }, [errors]);

  const fieldAccessibility = (name) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? "home-contact-" + name + "-error" : undefined,
  });

  const clearFieldFeedback = (event) => {
    const { name } = event.target;
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
    if (status && !pending) setStatus(null);
  };

  async function send(event) {
    event.preventDefault();
    if (requestRef.current) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const contact = {
      name: data.get("name").trim().slice(0, limits.name),
      email: data.get("email").trim().toLowerCase().slice(0, limits.email),
      message: data.get("message").trim().slice(0, limits.message),
      consent: data.has("consent"),
      topic: "General inquiry",
      website: data.get("website"),
    };

    const nextErrors = validationErrors(contact, form.elements.namedItem("email").validity.typeMismatch);
    focusFieldRef.current = Object.keys(nextErrors)[0];
    setErrors(nextErrors);
    if (focusFieldRef.current) {
      setStatus(null);
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;
    setStatus({ type: "pending", text: "Sending your message…" });
    try {
      // Keep the same key on an unchanged retry, including after an ambiguous failure.
      const draft = JSON.stringify(contact);
      if (retryRef.current?.draft !== draft) retryRef.current = { draft, id: crypto.randomUUID() };
      const result = await requestJson("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, submissionId: retryRef.current.id }),
        signal: controller.signal,
      });
      if (result?.ok !== true) throw new ApiRequestError("Missing inbox acknowledgement", 503);
      if (controller.signal.aborted) return;
      form.reset();
      retryRef.current = null;
      setStatus({ type: "success", text: "Message sent. Reggie can reply by email." });
    } catch (error) {
      if (!controller.signal.aborted) setStatus({ type: "error", text: failureMessage(error) });
    } finally {
      requestRef.current = null;
    }
  }

  const fieldError = (name) => errors[name] && (
    <span id={"home-contact-" + name + "-error"} className="home-contact-form__error">{errors[name]}</span>
  );

  return (
    <form ref={formRef} className="home-contact-form" aria-labelledby="home-contact-heading" noValidate onSubmit={send} onChange={clearFieldFeedback}>
      <fieldset disabled={pending}>
        <div hidden>
          <label htmlFor="home-contact-website">Company website</label>
          <input id="home-contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="home-contact-form__field">
          <label htmlFor="home-contact-name">Name</label>
          <input id="home-contact-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={limits.name} required {...fieldAccessibility("name")} />
          {fieldError("name")}
        </div>
        <div className="home-contact-form__field">
          <label htmlFor="home-contact-email">Email</label>
          <input id="home-contact-email" name="email" type="email" autoComplete="email" maxLength={limits.email} required {...fieldAccessibility("email")} />
          {fieldError("email")}
        </div>
        <div className="home-contact-form__field">
          <label htmlFor="home-contact-message">Message</label>
          <textarea id="home-contact-message" name="message" rows={4} minLength={10} maxLength={limits.message} required {...fieldAccessibility("message")} />
          {fieldError("message")}
        </div>
        <div className="home-contact-form__field">
          <label className="home-contact-form__consent" htmlFor="home-contact-consent">
            <input id="home-contact-consent" type="checkbox" name="consent" required {...fieldAccessibility("consent")} />
            <span>I agree that Reggie may use my details to reply.</span>
          </label>
          <a className="home-contact-form__privacy" href="/privacy">Privacy notice</a>
          {fieldError("consent")}
        </div>
      </fieldset>
      <div className="home-contact-form__actions">
        <button type="submit" className="btn btn-primary" aria-disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
        <a href={emailHref}>Email me directly</a>
      </div>
      <p className="home-contact-form__status" data-type={status?.type} role="status">{status?.text}</p>
    </form>
  );
}
