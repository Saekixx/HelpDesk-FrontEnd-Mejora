import { Navigate, Route, Routes } from "react-router-dom";
import DashboardPage from "./pages/DashboardPage";
import EquiposPage from "./pages/EquiposPage";
import TicketPage from "./pages/TicketPage";
import SoftwarePage from "./pages/SoftwarePage";
import HardwarePage from "./pages/HardwarePage";
import CronogramaPage from "./pages/CronogramaPage";
import TicketDetailPage from "./pages/TicketDetailPage";

function RemotoRoutes() {
  return (
    <Routes>
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="equipos" element={<EquiposPage />} />
      <Route path="hardware" element={<HardwarePage />} />
      <Route path="software" element={<SoftwarePage />} />
      <Route path="tickets" element={<TicketPage />} />
      <Route path="tickets/:id" element={<TicketDetailPage />} />
      <Route path="cronograma-citas" element={<CronogramaPage />} />
      {/* Redirección por defecto: la raíz del módulo y cualquier ruta desconocida van al dashboard */}
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  );
}

export default RemotoRoutes;
