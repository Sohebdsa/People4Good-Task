import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from '../components/ProtectedRoutes' 
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import AdminDashboard from '../pages/admin/AdminDashboard'
import EmployeeDashboard from '../pages/employee/EmployeeDashboard'
import PageNotFound from '../pages/PageNotFound'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin/dashboard" element={<ProtectedRoute role="Admin"><AdminDashboard /></ProtectedRoute>}/>
         <Route path="/employee/dashboard" element={ <ProtectedRoute role="Employee"> <EmployeeDashboard /></ProtectedRoute>}/>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element = {<PageNotFound/>}/>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
