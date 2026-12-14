import { Navigate, Route, Routes } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import EquiposPage from "./pages/EquiposPage";
import HardwarePage from "./pages/HardwarePage";
import SoftwarePage from "./pages/SoftwarePage";
import CronogramaCitasPage from "./pages/CronogramaCitasPage";

function InsituRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="usuarios" element={<div>Usuarios Soporte INSITU</div>} />
      <Route path="equipos" element={<EquiposPage />} />
      <Route path="hardware" element={<HardwarePage />} />
      <Route path="software" element={<SoftwarePage />} />
      <Route path="cronograma-citas" element={<CronogramaCitasPage />} />
      {/* Redirección por defecto: la raíz del módulo y cualquier ruta desconocida van al dashboard */}
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
}

export default InsituRoutes;
