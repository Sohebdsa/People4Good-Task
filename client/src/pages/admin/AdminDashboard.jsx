import { useState, useEffect } from "react";
import { Paperclip } from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../../components/Navbar";
import api from "../../api/axios";

const statusBadge = {
  Pending: "badge badge-pending",
  "In Progress": "badge badge-progress",
  Completed: "badge badge-completed",
};

const CATEGORIES = ["Design", "Development", "Research", "Testing", "Documentation", "Other"];

function AdminDashboard() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    assigned_to: "",
    deadline: "",
    category: "",
  });
  const [file, setFile] = useState(null);

  const fetchData = async () => {
    try {
      const [tasksRes, empRes] = await Promise.all([
        api.get("/tasks"),
        api.get("/users/employees"),
      ]);
      setTasks(tasksRes.data.tasks);
      setEmployees(empRes.data.employees);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.assigned_to) return toast.error("Please select an employee");
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append("title", form.title);
      data.append("description", form.description);
      data.append("assigned_to", form.assigned_to);
      if (form.deadline) data.append("deadline", form.deadline);
      if (form.category) data.append("category", form.category);
      if (file) data.append("attachment", file);

      await api.post("/tasks", data);
      toast.success("Task created");
      setForm({ title: "", description: "", assigned_to: "", deadline: "", category: "" });
      setFile(null);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create task");
    } finally {
      setSubmitting(false);
    }
  };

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
            <h2>Admin Dashboard</h2>
            <p>Create tasks and track employee progress</p>
          </div>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total Tasks</div>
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

        <div className="create-task-section">
          <h3>Create New Task</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Title</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Task title"
                  required
                />
              </div>
              <div className="form-group">
                <label>Assign to</label>
                <select
                  name="assigned_to"
                  value={form.assigned_to}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select employee</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Deadline</label>
                <input
                  name="deadline"
                  type="date"
                  value={form.deadline}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Task details..."
                required
              />
            </div>
            <div className="form-group">
              <label>Attachment (optional)</label>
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
            <button
              className="btn btn-primary"
              type="submit"
              disabled={submitting}
              style={{ width: "auto" }}
            >
              {submitting ? "Creating..." : "Create Task"}
            </button>
          </form>
        </div>

        <div className="section-title">All Tasks</div>
        {loading ? (
          <p style={{ color: "var(--muted)" }}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Create one above.</p>
          </div>
        ) : (
          <div className="task-grid">
            {tasks.map((task) => (
              <div className="task-card" key={task.id}>
                <div className="task-card-header">
                  <div>
                    <div className="task-card-title">{task.title}</div>
                    <div className="task-card-meta">
                      <span>Assigned to: {task.employee_name}</span>
                      {task.category && <span>{task.category}</span>}
                      {task.deadline && (
                        <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <span className={statusBadge[task.status]}>{task.status}</span>
                </div>
                {task.description && (
                  <p className="task-card-description">{task.description}</p>
                )}
                {task.remarks && (
                  <div className="remarks-block">
                    <strong>Employee Remarks</strong>
                    <div>{task.remarks}</div>
                  </div>
                )}
                <div className="task-card-footer">
                  <div style={{ display: "flex", gap: 12 }}>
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
                        <Paperclip size={13} /> Deliverable
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default AdminDashboard;
