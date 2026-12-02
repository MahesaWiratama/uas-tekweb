import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/admin/AdminLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { USER_ROLES } from './constants/apiEndpoints';
import { Login } from './pages/Login';
import { Unauthorized } from './pages/Unauthorized';
import { Approvals } from './pages/admin/Approvals';
import { Dashboard } from './pages/admin/Dashboard';
import { ManageEquipments } from './pages/admin/ManageEquipments';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.LABORAN]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="equipments" element={<ManageEquipments />} />
          <Route path="approvals" element={<Approvals />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
}

export default App;
