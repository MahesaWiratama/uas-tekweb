import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from './components/PublicLayout';
import { AdminLayout } from './components/admin/AdminLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { USER_ROLES } from './constants/apiEndpoints';
import BorrowForm from './pages/BorrowForm';
import EquipmentDetail from './pages/EquipmentDetail';
import Home from './pages/Home';
import { Login } from './pages/Login';
import { Unauthorized } from './pages/Unauthorized';
import { Approvals } from './pages/admin/Approvals';
import { Dashboard } from './pages/admin/Dashboard';
import { ManageEquipments } from './pages/admin/ManageEquipments';

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/equipment/:id" element={<EquipmentDetail />} />
        <Route path="/borrow" element={<BorrowForm />} />
      </Route>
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
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
