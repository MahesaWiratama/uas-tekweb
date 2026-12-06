import { HelmetProvider } from 'react-helmet-async';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './components/PublicLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { USER_ROLES } from './constants/apiEndpoints';

import Home from './pages/Home';
import EquipmentDetail from './pages/EquipmentDetail';
import BorrowForm from './pages/BorrowForm';
import StudentDashboard from './pages/StudentDashboard'; // Import Dashboard Mahasiswa
import { Login } from './pages/Login';
import { Unauthorized } from './pages/Unauthorized';
import { Approvals } from './pages/admin/Approvals';
import { Dashboard } from './pages/admin/Dashboard';
import { ManageEquipments } from './pages/admin/ManageEquipments';

function App() {
  return (
    <HelmetProvider>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/equipment/:id" element={<EquipmentDetail />} />
          <Route path="/borrow" element={<BorrowForm />} />
        </Route>

        {/* RUTE DASHBOARD KHUSUS MAHASISWA */}
        <Route path="/mahasiswa/dashboard" element={<StudentDashboard />} />

        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* RUTE ADMIN LABORAN */}
        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.LABORAN]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="equipments" element={<ManageEquipments />} />
            <Route path="approvals" element={<Approvals />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HelmetProvider>
  );
}

export default App;