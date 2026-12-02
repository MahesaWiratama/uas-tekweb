import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import EquipmentDetail from './pages/EquipmentDetail';
import BorrowForm from './pages/BorrowForm';

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/equipment/:id" element={<EquipmentDetail />} />
            <Route path="/borrow" element={<BorrowForm />} />
          </Routes>
        </div>
      </BrowserRouter>
    </HelmetProvider>
  );
}