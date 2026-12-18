import { api } from "@/lib/axios";
import type { ApiResponse } from "@/types/api.types";
import type {
  DashboardAdminData,
  DashboardAdminParams,
} from "@/types/dashboard/dashboard-admin.types";

/**
 * Obtiene los datos del Dashboard de Administrador.
 * Endpoint: GET /dashboard/admin
 */
export const getDashboardAdmin = async (
  params?: DashboardAdminParams,
): Promise<ApiResponse<DashboardAdminData>> => {
  const response = await api.get<ApiResponse<DashboardAdminData>>(
    "/dashboard/admin",
    { params },
  );
  return response.data;
};
