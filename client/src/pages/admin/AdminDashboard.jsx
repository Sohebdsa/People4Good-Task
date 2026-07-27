import { useState, useEffect } from "react";
import { Paperclip } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const CATEGORIES = ["Design", "Development", "Research", "Testing", "Documentation", "Other"];
const today = new Date().toISOString().split("T")[0];

function AdminDashboard() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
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
    if (form.deadline && form.deadline < today) return toast.error("Deadline cannot be in the past");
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
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Dashboard</h2>
          <p>Overview and task creation</p>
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
        <div className="stat-card">
          <div className="stat-label">Employees</div>
          <div className="stat-value">{employees.length}</div>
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
                min={today}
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
    </div>
  );
}

export default AdminDashboard;
