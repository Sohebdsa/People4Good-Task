import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Paperclip, ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const PAGE_SIZE = 5;

const statusBadge = {
  Pending: "badge badge-pending",
  "In Progress": "badge badge-progress",
  Completed: "badge badge-completed",
};

function EmployeeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    Promise.all([api.get("/users/employees"), api.get("/tasks")])
      .then(([empRes, taskRes]) => {
        const found = empRes.data.employees.find((e) => e.id === parseInt(id));
        if (!found) {
          toast.error("Employee not found");
          navigate("/admin/employees");
          return;
        }
        setEmployee(found);
        const empTasks = taskRes.data.tasks.filter(
          (t) => t.assigned_to === parseInt(id)
        );
        setTasks(empTasks);
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  }, [id]);

  const totalPages = Math.max(1, Math.ceil(tasks.length / PAGE_SIZE));
  const paginated = tasks.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pending = tasks.filter((t) => t.status === "Pending").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const completed = tasks.filter((t) => t.status === "Completed").length;

  if (loading) return <div className="dashboard"><p style={{ color: "var(--muted)" }}>Loading...</p></div>;

  return (
    <div className="dashboard">
      <button className="back-link" onClick={() => navigate("/admin/employees")}>
        <ArrowLeft size={14} /> Back to Employees
      </button>

      {employee && (
        <>
          <div className="detail-header">
            <div className="detail-avatar">
              {employee.name.charAt(0).toUpperCase()}
            </div>
            <div className="detail-info">
              <h2>{employee.name}</h2>
              <p>{employee.email} &nbsp;·&nbsp; Employee</p>
            </div>
          </div>

          <div className="stats-row" style={{ marginBottom: 28 }}>
            <div className="stat-card">
              <div className="stat-label">Assigned</div>
              <div className="stat-value">{tasks.length}</div>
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

          <div className="section-title">Assigned Tasks</div>
          {tasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks assigned to {employee.name} yet.</p>
            </div>
          ) : (
            <>
              <div className="task-grid">
                {paginated.map((task) => (
                  <div className="task-card" key={task.id}>
                    <div className="task-card-header">
                      <div>
                        <div className="task-card-title">{task.title}</div>
                        <div className="task-card-meta">
                          {task.category && <span>{task.category}</span>}
                          {task.deadline && (
                            <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                          )}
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
                        <strong>Remarks</strong>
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

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setPage((p) => p - 1)}
                    disabled={page === 1}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <span className="pagination-info">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page === totalPages}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

export default EmployeeDetail;
