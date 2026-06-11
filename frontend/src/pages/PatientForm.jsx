import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import toast from "react-hot-toast";
import { createPatient, updatePatient, getPatient } from "../services/api";

const INITIAL = {
  full_name: "",
  date_of_birth: "",
  email: "",
  glucose: "",
  haemoglobin: "",
  cholesterol: "",
};

function Field({ label, hint, error, children }) {
  return (
    <div className="field">
      <label>
        {label}
        {hint && <span className="field-hint">({hint})</span>}
      </label>
      {children}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export default function PatientForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    getPatient(id)
      .then((res) => {
        const p = res.data.data;
        setForm({
          full_name: p.full_name,
          date_of_birth: p.date_of_birth,
          email: p.email,
          glucose: String(p.glucose),
          haemoglobin: String(p.haemoglobin),
          cholesterol: String(p.cholesterol),
        });
      })
      .catch(() => {
        toast.error("Could not load patient data.");
        navigate("/");
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate]);

  function set(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      setErrors((er) => ({ ...er, [field]: undefined }));
    };
  }

  function clientValidate() {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = "Full name is required.";
    if (!form.date_of_birth) {
      errs.date_of_birth = "Date of birth is required.";
    } else if (new Date(form.date_of_birth) >= new Date()) {
      errs.date_of_birth = "Date of birth cannot be today or in the future.";
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) errs.email = "Email is required.";
    else if (!emailRe.test(form.email)) errs.email = "Enter a valid email address.";
    ["glucose", "haemoglobin", "cholesterol"].forEach((f) => {
      if (form[f] === "") errs[f] = `${f} is required.`;
      else if (isNaN(Number(form[f]))) errs[f] = `${f} must be a number.`;
      else if (Number(form[f]) <= 0) errs[f] = `${f} must be greater than 0.`;
    });
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = clientValidate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const payload = {
      ...form,
      glucose: parseFloat(form.glucose),
      haemoglobin: parseFloat(form.haemoglobin),
      cholesterol: parseFloat(form.cholesterol),
    };

    setSubmitting(true);
    try {
      if (isEdit) {
        await updatePatient(id, payload);
        toast.success("Patient updated with fresh AI prediction.");
      } else {
        await createPatient(payload);
        toast.success("Patient added — AI prediction generated!");
      }
      navigate("/");
    } catch (err) {
      const msg = err.response?.data?.error;
      if (Array.isArray(msg)) {
        const mapped = {};
        msg.forEach((m) => {
          const f = Object.keys(INITIAL).find((k) => m.toLowerCase().includes(k));
          if (f) mapped[f] = m; else mapped._general = m;
        });
        setErrors(mapped);
      } else {
        toast.error(msg || "Something went wrong.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="loading-state">Loading…</p>;

  return (
    <div className="page-narrow">
      <div className="breadcrumb">
        <Link to="/" className="breadcrumb-back">
          <FiArrowLeft />
          Dashboard
        </Link>
        <span>/</span>
        <span className="breadcrumb-current">{isEdit ? "Edit Patient" : "Add Patient"}</span>
      </div>

      <div className="card card-padded">
        <h2 className="page-title">
          {isEdit ? "Edit Patient Record" : "New Patient Record"}
        </h2>
        <p className="page-desc">
          {isEdit
            ? "Update the details below. An AI prediction will re-run if blood values change."
            : "Fill in the patient's details. An AI health prediction will be generated automatically."}
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-span-2">
              <Field label="Full Name" error={errors.full_name}>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={set("full_name")}
                  placeholder="Jane Smith"
                  className={`input-field${errors.full_name ? " input-error" : ""}`}
                />
              </Field>
            </div>

            <Field label="Date of Birth" error={errors.date_of_birth}>
              <input
                type="date"
                value={form.date_of_birth}
                onChange={set("date_of_birth")}
                max={new Date().toISOString().split("T")[0]}
                className={`input-field${errors.date_of_birth ? " input-error" : ""}`}
              />
            </Field>

            <Field label="Email Address" error={errors.email}>
              <input
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="jane@example.com"
                className={`input-field${errors.email ? " input-error" : ""}`}
              />
            </Field>

            <div className="form-span-2">
              <p className="section-label">Blood Test Values</p>
            </div>

            <Field label="Glucose" hint="mg/dL · normal fasting: 70–99" error={errors.glucose}>
              <input
                type="number"
                step="0.1"
                value={form.glucose}
                onChange={set("glucose")}
                placeholder="90"
                className={`input-field${errors.glucose ? " input-error" : ""}`}
              />
            </Field>

            <Field label="Haemoglobin" hint="g/dL · normal: 12–17.5" error={errors.haemoglobin}>
              <input
                type="number"
                step="0.1"
                value={form.haemoglobin}
                onChange={set("haemoglobin")}
                placeholder="14"
                className={`input-field${errors.haemoglobin ? " input-error" : ""}`}
              />
            </Field>

            <Field label="Cholesterol" hint="mg/dL · desirable: <200" error={errors.cholesterol}>
              <input
                type="number"
                step="0.1"
                value={form.cholesterol}
                onChange={set("cholesterol")}
                placeholder="180"
                className={`input-field${errors.cholesterol ? " input-error" : ""}`}
              />
            </Field>
          </div>

          {errors._general && (
            <p className="alert-error">{errors._general}</p>
          )}

          <div className="info-box">
            <svg className="info-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20A10 10 0 0012 2z" />
            </svg>
            The AI health prediction will be generated automatically after saving and may take a few seconds.
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <span className="spinner" />
                  {isEdit ? "Saving…" : "Creating…"}
                </>
              ) : (
                isEdit ? "Save Changes" : "Add Patient"
              )}
            </button>
            <Link to="/" className="btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
