import { Route, Routes } from "react-router-dom";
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
      {/* Redirección por defecto dentro del módulo si es necesario */}
      <Route path="*" element={<div>Dashboard Soporte INSITU</div>} />
    </Routes>
  );
}

export default InsituRoutes;
