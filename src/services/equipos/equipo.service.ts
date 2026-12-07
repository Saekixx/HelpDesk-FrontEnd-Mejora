import { api } from "@/lib/axios";
import { ApiResponse, NestedPaginatedResponse } from "@/types/api.types";
import {
  AsignarSoftwareStockDTO,
  AssignEquipoDTO,
  CreateEquipoDTO,
  MontarComponenteStockDTO,
  ReemplazarComponenteStockDTO,
  ReemplazarSoftwareStockDTO,
  RegistrarAsignarSoftwareDTO,
  RegistrarInstalarComponenteDTO,
  RegistrarReemplazarComponenteDTO,
  RegistrarReemplazarSoftwareDTO,
} from "@/types/equipo/equipo.requets.type";
import {
  EquipoBackendItem,
  EquipoHojaVida,
  GetEquiposParams,
} from "@/types/equipo/equipo.type";

/**
 * Registrar un nuevo equipo
 * Endpoint: POST /equipos
 */
export const crearEquipo = async (
  data: CreateEquipoDTO,
): Promise<ApiResponse<any>> => {
  const response = await api.post<ApiResponse<any>>("/equipos", data);
  return response.data;
};

/**
 * Obtener listado paginado y filtrado de equipos
 * Endpoint: GET /equipos
 */
export const getEquiposList = async (
  params?: GetEquiposParams,
): Promise<ApiResponse<NestedPaginatedResponse<EquipoBackendItem>>> => {
  const response = await api.get<
    ApiResponse<NestedPaginatedResponse<EquipoBackendItem>>
  >("/equipos", { params });
  return response.data;
};

/**
 * Obtener la hoja de vida de un equipo por ID
 * Endpoint: GET /equipos/{id}
 */
export const getEquipoById = async (
  id: number | string,
): Promise<ApiResponse<EquipoHojaVida>> => {
  const response = await api.get<ApiResponse<EquipoHojaVida>>(`/equipos/${id}`);
  return response.data;
};

/**
 * Liberar un equipo (desvincula trabajador y deja estado en En_Almacen)
 * Endpoint: PATCH /equipos/{id}/liberar
 */
export const liberarEquipo = async (
  id: number | string,
): Promise<ApiResponse<null>> => {
  const response = await api.patch<ApiResponse<null>>(`/equipos/${id}/liberar`);
  return response.data;
};

/**
 * Asignar un equipo a un trabajador (deja estado en Activo)
 * Endpoint: PATCH /equipos/{id}/asignar
 */
export const asignarEquipo = async (
  id: number | string,
  data: AssignEquipoDTO,
): Promise<ApiResponse<any>> => {
  const response = await api.patch<ApiResponse<any>>(
    `/equipos/${id}/asignar`,
    data,
  );
  return response.data;
};

/**
 * Activar o desactivar un equipo
 * Endpoint: PATCH /equipos/{id}/estado
 */
export const toggleEquipoEstado = async (
  id: number | string,
): Promise<ApiResponse<any>> => {
  const response = await api.patch<ApiResponse<any>>(`/equipos/${id}/estado`);
  return response.data;
};

// ==========================================
// HARDWARE EN EQUIPO
// ==========================================

/**
 * Montar en un equipo un componente que está en stock
 * Endpoint: POST /equipos/{id}/componentes/montar-stock
 */
export const montarComponenteStock = async (
  idEquipo: number | string,
  data: MontarComponenteStockDTO,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>(
    `/equipos/${idEquipo}/componentes/montar-stock`,
    data,
  );
  return response.data;
};

/**
 * Registrar un componente nuevo e instalarlo en un equipo
 * Endpoint: POST /equipos/{id}/componentes/registrar-instalar
 */
export const registrarInstalarComponente = async (
  idEquipo: number | string,
  data: RegistrarInstalarComponenteDTO,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>(
    `/equipos/${idEquipo}/componentes/registrar-instalar`,
    data,
  );
  return response.data;
};

/**
 * Reemplazar un componente de un equipo con una pieza de stock
 * Endpoint: POST /equipos/{id}/componentes/{idHardwareActual}/reemplazar-stock
 */
export const reemplazarComponenteStock = async (
  idEquipo: number | string,
  idHardwareActual: number | string,
  data: ReemplazarComponenteStockDTO,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>(
    `/equipos/${idEquipo}/componentes/${idHardwareActual}/reemplazar-stock`,
    data,
  );
  return response.data;
};

/**
 * Reemplazar un componente de un equipo registrando una pieza nueva
 * Endpoint: POST /equipos/{id}/componentes/{idHardwareActual}/registrar-reemplazar
 */
export const registrarReemplazarComponente = async (
  idEquipo: number | string,
  idHardwareActual: number | string,
  data: RegistrarReemplazarComponenteDTO,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>(
    `/equipos/${idEquipo}/componentes/${idHardwareActual}/registrar-reemplazar`,
    data,
  );
  return response.data;
};

// ==========================================
// SOFTWARE EN EQUIPO
// ==========================================

/**
 * Asignar a un equipo una licencia de software en stock
 * Endpoint: POST /equipos/{id}/software/asignar-stock
 */
export const asignarSoftwareStock = async (
  idEquipo: number | string,
  data: AsignarSoftwareStockDTO,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>(
    `/equipos/${idEquipo}/software/asignar-stock`,
    data,
  );
  return response.data;
};

/**
 * Registrar un software nuevo y asignarlo a un equipo
 * Endpoint: POST /equipos/{id}/software/registrar-asignar
 */
export const registrarAsignarSoftware = async (
  idEquipo: number | string,
  data: RegistrarAsignarSoftwareDTO,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>(
    `/equipos/${idEquipo}/software/registrar-asignar`,
    data,
  );
  return response.data;
};

/**
 * Reemplazar una licencia de un equipo con una de stock
 * Endpoint: POST /equipos/{id}/software/{idSoftwareEquipos}/reemplazar-stock
 */
export const reemplazarSoftwareStock = async (
  idEquipo: number | string,
  idSoftwareEquipos: number | string,
  data: ReemplazarSoftwareStockDTO,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>(
    `/equipos/${idEquipo}/software/${idSoftwareEquipos}/reemplazar-stock`,
    data,
  );
  return response.data;
};

/**
 * Reemplazar una licencia de un equipo registrando un software nuevo
 * Endpoint: POST /equipos/{id}/software/{idSoftwareEquipos}/registrar-reemplazar
 */
export const registrarReemplazarSoftware = async (
  idEquipo: number | string,
  idSoftwareEquipos: number | string,
  data: RegistrarReemplazarSoftwareDTO,
): Promise<ApiResponse<null>> => {
  const response = await api.post<ApiResponse<null>>(
    `/equipos/${idEquipo}/software/${idSoftwareEquipos}/registrar-reemplazar`,
    data,
  );
  return response.data;
};
