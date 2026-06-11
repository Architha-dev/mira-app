import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { FiArrowLeft, FiEdit2, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import { getPatient, deletePatient, rePredict } from "../services/api";
import ConfirmModal from "../components/ConfirmModal";

const BLOOD_CLASSES = {
  normal: "blood-normal",
  low: "blood-low",
  high: "blood-high",
};

function BloodRow({ label, value, unit, low, high }) {
  const flag = value < low ? "low" : value > high ? "high" : "normal";
  return (
    <div className="blood-row">
      <span className="blood-label">{label}</span>
      <div className="blood-value-wrap">
        <span className={`blood-value ${BLOOD_CLASSES[flag]}`}>
          {value} {unit}
        </span>
        <span className="blood-ref">ref: {low}–{high}</span>
      </div>
    </div>
  );
}

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    getPatient(id)
      .then((r) => setPatient(r.data.data))
      .catch(() => { toast.error("Patient not found."); navigate("/"); });
  }, [id, navigate]);

  async function handleRePredict() {
    setPredicting(true);
    try {
      const res = await rePredict(id);
      setPatient(res.data.data);
      toast.success("AI prediction updated.");
    } catch {
      toast.error("Prediction failed.");
    } finally {
      setPredicting(false);
    }
  }

  async function handleDelete() {
    try {
      await deletePatient(id);
      toast.success("Patient deleted.");
      navigate("/");
    } catch {
      toast.error("Delete failed.");
    }
  }

  function age(dob) {
    return Math.floor((Date.now() - new Date(dob)) / (1000 * 60 * 60 * 24 * 365.25));
  }

  if (!patient) return <p className="loading-state">Loading…</p>;

  return (
    <div className="page-narrow">
      <div className="breadcrumb">
        <Link to="/" className="breadcrumb-back">
          <FiArrowLeft />
          Dashboard
        </Link>
        <span>/</span>
        <span className="breadcrumb-current">{patient.full_name}</span>
      </div>

      <div className="card patient-header">
        <div className="patient-header-left">
          <div className="avatar">
            {patient.full_name[0].toUpperCase()}
          </div>
          <div>
            <h2 className="patient-name">{patient.full_name}</h2>
            <p className="patient-meta">
              {patient.email} · Age {age(patient.date_of_birth)}
            </p>
          </div>
        </div>
        <div className="header-actions">
          <Link
            to={`/patients/${id}/edit`}
            className="icon-btn icon-btn-edit icon-btn-lg"
            title="Edit"
            aria-label="Edit patient"
          >
            <FiEdit2 />
          </Link>
          <button
            type="button"
            onClick={() => setShowDelete(true)}
            className="icon-btn icon-btn-delete icon-btn-lg"
            title="Delete"
            aria-label="Delete patient"
          >
            <FiTrash2 />
          </button>
        </div>
      </div>

      <div className="card section-card">
        <h3 className="section-title">Blood Test Results</h3>
        <p className="section-subtitle">Reference ranges shown for general adults.</p>
        <BloodRow label="Fasting Glucose" value={patient.glucose} unit="mg/dL" low={70} high={99} />
        <BloodRow label="Haemoglobin" value={patient.haemoglobin} unit="g/dL" low={12} high={17.5} />
        <BloodRow label="Total Cholesterol" value={patient.cholesterol} unit="mg/dL" low={0} high={199} />
      </div>

      <div className="card section-card">
        <div className="assessment-header">
          <h3 className="section-title">AI Health Assessment</h3>
          <button
            onClick={handleRePredict}
            disabled={predicting}
            className="btn-secondary btn-sm"
          >
            {predicting ? (
              <>
                <span className="spinner spinner-sm" />
                Updating…
              </>
            ) : "Re-run Prediction"}
          </button>
        </div>

        {patient.remarks ? (
          <p className="remarks-box">{patient.remarks}</p>
        ) : (
          <p className="remarks-empty">No prediction generated yet.</p>
        )}

        <p className="disclaimer">
          ⚠ This is a decision-support tool only. It does not constitute a medical diagnosis.
        </p>
      </div>

      <ConfirmModal
        open={showDelete}
        title="Delete Patient"
        message={`Are you sure you want to permanently delete ${patient.full_name}?`}
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      />
    </div>
  );
}
