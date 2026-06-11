import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEdit2, FiTrash2 } from "react-icons/fi";
import toast from "react-hot-toast";
import { getPatients, deletePatient } from "../services/api";
import ConfirmModal from "../components/ConfirmModal";

const STAT_COLORS = {
  default: "stat-default",
  brand: "stat-brand",
  amber: "stat-amber",
  red: "stat-red",
};

function StatCard({ label, value, sub, color }) {
  return (
    <div className="card stat-card">
      <p className="stat-label">{label}</p>
      <p className={`stat-value ${STAT_COLORS[color] || STAT_COLORS.default}`}>{value}</p>
      {sub && <p className="stat-sub">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await getPatients();
      setPatients(res.data.data);
    } catch {
      toast.error("Failed to load patients.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePatient(deleteTarget.id);
      toast.success(`${deleteTarget.full_name} deleted.`);
      setPatients((p) => p.filter((x) => x.id !== deleteTarget.id));
    } catch {
      toast.error("Delete failed.");
    } finally {
      setDeleteTarget(null);
    }
  };

  const filtered = patients.filter((p) =>
    [p.full_name, p.email].some((f) =>
      f.toLowerCase().includes(search.toLowerCase())
    )
  );

  function age(dob) {
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
  }

  return (
    <>
      <div className="stats-grid">
        <StatCard label="Total Patients" value={patients.length} color="default" />
        <StatCard
          label="Analysed"
          value={patients.filter((p) => p.remarks).length}
          sub="AI remarks generated"
          color="brand"
        />
        <StatCard
          label="High Glucose"
          value={patients.filter((p) => p.glucose > 99).length}
          sub="> 99 mg/dL"
          color="amber"
        />
        <StatCard
          label="High Cholesterol"
          value={patients.filter((p) => p.cholesterol >= 200).length}
          sub="≥ 200 mg/dL"
          color="red"
        />
      </div>

      <div className="card">
        <div className="card-toolbar">
          <h2>Patient Records</h2>
          <div className="toolbar-actions">
            <input
              type="search"
              placeholder="Search name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field input-search"
            />
            <Link to="/patients/new" className="btn-primary">
              + Add Patient
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            {search ? "No patients match your search." : "No patients yet. Add one to get started."}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Email</th>
                  <th>Glucose</th>
                  <th>Hb</th>
                  <th>Cholesterol</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="text-strong">{p.full_name}</td>
                    <td className="text-muted">{age(p.date_of_birth)}</td>
                    <td className="text-muted">{p.email}</td>
                    <td>
                      <span className={p.glucose > 99 ? "badge-warning" : "badge-normal"}>
                        {p.glucose}
                      </span>
                    </td>
                    <td className="text-muted">{p.haemoglobin}</td>
                    <td>
                      <span className={p.cholesterol >= 200 ? "badge-danger" : "badge-normal"}>
                        {p.cholesterol}
                      </span>
                    </td>
                    <td className="remarks-cell">
                      <p className="remarks-text" title={p.remarks}>
                        {p.remarks || <span className="remarks-pending">Pending</span>}
                      </p>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          onClick={() => navigate(`/patients/${p.id}`)}
                          className="icon-btn icon-btn-view"
                          title="View"
                          aria-label="View patient"
                        >
                          <FiEye />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/patients/${p.id}/edit`)}
                          className="icon-btn icon-btn-edit"
                          title="Edit"
                          aria-label="Edit patient"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="icon-btn icon-btn-delete"
                          title="Delete"
                          aria-label="Delete patient"
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Patient"
        message={`Are you sure you want to delete ${deleteTarget?.full_name}? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
