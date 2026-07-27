import { useState, useEffect } from "react";
import { Paperclip, X } from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../../components/Navbar";
import api from "../../api/axios";

const statusBadge = {
  Pending: "badge badge-pending",
  "In Progress": "badge badge-progress",
  Completed: "badge badge-completed",
};

function UpdateModal({ task, onClose, onUpdated }) {
  const [form, setForm] = useState({
    status: task.status,
    remarks: task.remarks || "",
  });
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.remarks.trim()) return toast.error("Remarks are required");
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append("status", form.status);
      data.append("remarks", form.remarks);
      if (file) data.append("attachment", file);

      await api.patch(`/tasks/${task.id}/status`, data);
      toast.success("Task updated");
      onUpdated();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update task");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>Update Task</h3>
          <button
            className="btn btn-outline btn-sm"
            onClick={onClose}
            style={{ padding: "4px 8px" }}
          >
            <X size={14} />
          </button>
        </div>
        <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 18 }}>
          {task.title}
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="form-group">
            <label>Progress Remarks <span style={{ color: "var(--danger)" }}>*</span></label>
            <textarea
              name="remarks"
              value={form.remarks}
              onChange={handleChange}
              placeholder="Describe your progress..."
              required
            />
          </div>
          <div className="form-group">
            <label>Upload Deliverable (optional)</label>
            <label className="file-upload-label">
              <Paperclip size={14} />
              {file ? file.name : "Choose file (PDF or image)"}
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" style={{ width: "auto" }} disabled={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data.tasks);
    } catch {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const completed = tasks.filter((t) => t.status === "Completed").length;

  return (
    <>
      <Navbar />
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <h2>My Tasks</h2>
            <p>View and update your assigned tasks</p>
          </div>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total</div>
            <div className="stat-value">{total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value">{pending}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">In Progress</div>
            <div className="stat-value">{inProgress}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{completed}</div>
          </div>
        </div>

        {loading ? (
          <p style={{ color: "var(--muted)" }}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks assigned to you yet.</p>
          </div>
        ) : (
          <div className="task-grid">
            {tasks.map((task) => (
              <div className="task-card" key={task.id}>
                <div className="task-card-header">
                  <div>
                    <div className="task-card-title">{task.title}</div>
                    <div className="task-card-meta">
                      <span>{new Date(task.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className={statusBadge[task.status]}>{task.status}</span>
                </div>
                {task.description && (
                  <p className="task-card-description">{task.description}</p>
                )}
                {task.remarks && (
                  <div className="remarks-block">
                    <strong>Your last remarks</strong>
                    <div>{task.remarks}</div>
                  </div>
                )}
                <div className="task-card-footer">
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    {task.attachment_url && (
                      <a
                        className="attachment-link"
                        href={`${import.meta.env.VITE_API_URL?.replace("/api", "")}${task.attachment_url}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Paperclip size={13} /> Brief
                      </a>
                    )}
                    {task.employee_attachment_url && (
                      <a
                        className="attachment-link"
                        href={`${import.meta.env.VITE_API_URL?.replace("/api", "")}${task.employee_attachment_url}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Paperclip size={13} /> My Deliverable
                      </a>
                    )}
                  </div>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setSelected(task)}
                  >
                    Update
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <UpdateModal
          task={selected}
          onClose={() => setSelected(null)}
          onUpdated={fetchTasks}
        />
      )}
    </>
  );
}

export default EmployeeDashboard;
