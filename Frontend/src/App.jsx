import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { apiConfigured } from "./api/axios";

import Login from "./pages/Login";
import Register from "./pages/Register";

import VendorMesses from "./pages/vendor/VendorMesses";
import VendorProfile from "./pages/vendor/VendorProfile";
import VendorMenus from "./pages/vendor/VendorMenus";
import AddMess from "./pages/vendor/AddMess";
import AddMenu from "./pages/vendor/AddMenu";
import EditMenu from "./pages/vendor/EditMenu";
import EditMess from "./pages/vendor/EditMess";
import VendorPlans from "./pages/vendor/VendorPlans";
import AddPlan from "./pages/vendor/AddPlan";

import StudentDashboard from "./pages/student/StudentDashboard";
import MessDetails from "./pages/student/MessDetails";
import StudentProfile from "./pages/student/StudentProfile";

export default function App() {
  if (!apiConfigured) {
    return (
      <main className="auth-container">
        <section className="auth-card" role="alert">
          <h2>Mess Cards</h2>
          <p>The service API address is missing from this deployment.</p>
        </section>
      </main>
    );
  }
  return (
    <>
      {/*Global Toasts */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        draggable
      />

      {/* Routes */}
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Vendor */}
        <Route path="/vendor" element={<VendorMesses />} />
        <Route path="/vendor/profile" element={<VendorProfile />} />
        <Route path="/vendor/add-mess" element={<AddMess />} />
        <Route path="/vendor/:messId/menus" element={<VendorMenus />} />
        <Route path="/vendor/:messId/add-menu" element={<AddMenu />} />
        <Route path="/vendor/:messId/menu/:menuId/edit" element={<EditMenu />} />
        <Route path="/vendor/:messId/edit" element={<EditMess />} />
        <Route path="/vendor/:messId/plans" element={<VendorPlans />} />
        <Route path="/vendor/:messId/plans/add" element={<AddPlan />} />
        <Route
          path="/vendor/:messId/plans/:planId/edit"
          element={<AddPlan />}
        />

        {/* Student */}
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/mess/:messId" element={<MessDetails />} />
        <Route path="/student/profile" element={<StudentProfile />} />
      </Routes>
    </>
  );
}
