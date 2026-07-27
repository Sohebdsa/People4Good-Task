import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";

const PAGE_SIZE = 6;

function EmployeesList() {
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    Promise.all([api.get("/users/employees"), api.get("/tasks")])
      .then(([empRes, taskRes]) => {
        setEmployees(empRes.data.employees);
        setTasks(taskRes.data.tasks);
      })
      .catch(() => toast.error("Failed to load employees"))
      .finally(() => setLoading(false));
  }, []);

  const totalPages = Math.max(1, Math.ceil(employees.length / PAGE_SIZE));
  const paginated = employees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const taskCount = (empId) => tasks.filter((t) => t.assigned_to === empId).length;
  const completedCount = (empId) =>
    tasks.filter((t) => t.assigned_to === empId && t.status === "Completed").length;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Employees</h2>
          <p>{employees.length} employee{employees.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--muted)" }}>Loading...</p>
      ) : employees.length === 0 ? (
        <div className="empty-state">
          <p>No employees registered yet.</p>
        </div>
      ) : (
        <>
          <div className="employee-grid">
            {paginated.map((emp) => (
              <Link
                to={`/admin/employees/${emp.id}`}
                className="employee-card"
                key={emp.id}
              >
                <div className="employee-card-avatar">
                  {emp.name.charAt(0).toUpperCase()}
                </div>
                <div className="employee-card-name">{emp.name}</div>
                <div className="employee-card-email">{emp.email}</div>
                <div className="employee-card-tasks">
                  <span>{taskCount(emp.id)}</span> task{taskCount(emp.id) !== 1 ? "s" : ""} assigned
                  &nbsp;·&nbsp;
                  <span>{completedCount(emp.id)}</span> completed
                </div>
              </Link>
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

export default EmployeesList;
