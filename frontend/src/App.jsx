import { cloneElement, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const EMPTY = { full_name: "", email: "", phone: "", message: "" };

function validate(v) {
  const e = {};
  if (v.full_name.trim().length < 2) e.full_name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = "Enter a valid email address.";
  if (v.phone.trim() && !/^\+?[0-9 \-()]{7,20}$/.test(v.phone.trim()))
    e.phone = "Enter a valid phone number, or leave it blank.";
  if (!v.message.trim()) e.message = "Write a short message.";
  return e;
}

export default function App() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [serverError, setServerError] = useState("");

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setStatus("sending");
    setServerError("");
    try {
      const res = await fetch(`${API_URL}/api/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          phone: values.phone.trim() || null,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const detail = Array.isArray(body.detail)
          ? body.detail.map((d) => d.msg).join(" ")
          : body.detail;
        throw new Error(detail || "Something went wrong.");
      }
      setValues(EMPTY);
      setStatus("success");
    } catch (err) {
      setServerError(
        err instanceof TypeError ? "Can't reach the server. Check your connection and try again." : err.message
      );
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <main className="page">
        <section className="card" role="status">
          <h1>Message sent</h1>
          <p className="lede">Thanks, we have it and will reply by email.</p>
          <button className="btn" onClick={() => setStatus("idle")}>Send another message</button>
        </section>
      </main>
    );
  }

  const sending = status === "sending";

  return (
    <main className="page">
      <section className="card">
        <h1>Get in touch</h1>
        <p className="lede">Tell us what you need and we'll reply by email.</p>

        <form onSubmit={onSubmit} noValidate>
          <Field label="Full name" name="full_name" error={errors.full_name}>
            <input name="full_name" value={values.full_name} onChange={onChange} autoComplete="name" maxLength={100} />
          </Field>

          <Field label="Email" name="email" error={errors.email}>
            <input name="email" type="email" value={values.email} onChange={onChange} autoComplete="email" />
          </Field>

          <Field label="Phone (optional)" name="phone" error={errors.phone}>
            <input name="phone" type="tel" value={values.phone} onChange={onChange} autoComplete="tel" maxLength={20} />
          </Field>

          <Field label="Message" name="message" error={errors.message}>
            <textarea name="message" rows={5} value={values.message} onChange={onChange} maxLength={1000} />
          </Field>

          {status === "error" && <p className="banner" role="alert">{serverError}</p>}

          <button className="btn" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send message"}
          </button>
        </form>
      </section>
    </main>
  );
}

function Field({ label, name, error, children }) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={name}>{label}</label>
      {cloneWithA11y(children, name, error)}
      {error && <span className="error" id={`${name}-err`}>{error}</span>}
    </div>
  );
}

function cloneWithA11y(child, name, error) {
  return cloneElement(child, {
    id: name,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${name}-err` : undefined,
  });
}
