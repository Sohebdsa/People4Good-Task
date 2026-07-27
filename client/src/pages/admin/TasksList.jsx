import { useState, useEffect } from "react";
import { Paperclip, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const PAGE_SIZE = 5;

const statusBadge = {
  Pending: "badge badge-pending",
  "In Progress": "badge badge-progress",
  Completed: "badge badge-completed",
};

function TasksList() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    api.get("/tasks")
      .then((res) => setTasks(res.data.tasks))
      .catch(() => toast.error("Failed to load tasks"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === "All" ? tasks : tasks.filter((t) => t.status === filter);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilter = (f) => {
    setFilter(f);
    setPage(1);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>All Tasks</h2>
          <p>{filtered.length} task{filtered.length !== 1 ? "s" : ""}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["All", "Pending", "In Progress", "Completed"].map((f) => (
            <button
              key={f}
              onClick={() => handleFilter(f)}
              className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-outline"}`}
              style={{ width: "auto" }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--muted)" }}>Loading tasks...</p>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p>No tasks found.</p>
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
                  <span style={{ fontSize: 12, color: "var(--muted)" }}>
                    {new Date(task.created_at).toLocaleDateString()}
                  </span>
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
    </div>
  );
}

export default TasksList;
