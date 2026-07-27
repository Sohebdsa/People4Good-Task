import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, CheckSquare, Users, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="dot"></div>
          People4Good
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/admin/dashboard"
            className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/tasks"
            className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
          >
            <CheckSquare size={16} />
            Tasks
          </NavLink>
          <NavLink
            to="/admin/employees"
            className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
          >
            <Users size={16} />
            Employees
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <strong>{user?.name}</strong>
            {user?.role}
          </div>
          <button className="btn btn-outline btn-sm" onClick={handleLogout} style={{ width: "100%" }}>
            <LogOut size={13} /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
