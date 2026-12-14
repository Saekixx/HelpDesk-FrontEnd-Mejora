// shared/services/catalog.service.ts
import { api } from "@/lib/axios";
import {
  RoleOptionResponse,
  SelectOption,
  UsuarioOptionResponse,
} from "../types/select-option.types";

export interface GetTrabajadoresOptionsParams {
  search?: string;
  id_cliente?: number;
  id_sucursal?: number;
  id_area?: number;
  rol?: string;
}

export const getRolesOptions = async (): Promise<SelectOption<number>[]> => {
  const response = await api.get<{ data: RoleOptionResponse[] }>(
    "/role/options",
  );
  const rolesArray = response.data.data;

  return rolesArray.map((role) => ({
    value: role.id_rol,
    label: role.nombre.replace(/_/g, " "),
  }));
};

export const getClientesOptions = async (): Promise<SelectOption<number>[]> => {
  const response = await api.get<{
    data: { id: number; nombre: string }[];
  }>("/clientes/options");
  const clientsArray = response.data.data;

  return clientsArray.map((client) => ({
    value: client.id,
    label: client.nombre,
  }));
};

export const getSucursalesOptions = async (
  empresaId: number,
): Promise<SelectOption<number>[]> => {
  const response = await api.get<{
    data: { id: number; nombre: string }[];
  }>(`/sucursales/${empresaId}/options`);
  const branchesArray = response.data.data;

  return branchesArray.map((branch) => ({
    value: branch.id,
    label: branch.nombre,
  }));
};

export const getAreasOptions = async (
  sucursalId: number,
): Promise<SelectOption<number>[]> => {
  const response = await api.get<{
    data: { id: number; nombre: string }[];
  }>(`/areas/${sucursalId}/options`);
  const branchesArray = response.data.data;

  return branchesArray.map((branch) => ({
    value: branch.id,
    label: branch.nombre,
  }));
};

export const getPlanesOptions = async (): Promise<SelectOption<number>[]> => {
  const response = await api.get<{
    data: { id: number; nombre: string }[];
  }>("/planes/options");
  const plansArray = response.data.data;

  return plansArray.map((plan) => ({
    value: plan.id,
    label: plan.nombre,
  }));
};

export const getTrabajadoresOptions = async (
  params?: GetTrabajadoresOptionsParams,
): Promise<SelectOption<number>[]> => {
  const response = await api.get<{
    data: UsuarioOptionResponse[];
  }>("/usuario/options", { params });

  const usersArray = response.data.data;

  return usersArray.map((user) => ({
    value: user.id,
    label: user.nombre,
  }));
};

export const getZonasOptions = async (): Promise<SelectOption<number>[]> => {
  const response = await api.get<{
    data: { id_zona: number; nombre_zona: string }[];
  }>("/zona/options");

  const zonesArray = response.data.data;

  return zonesArray.map((zone) => ({
    value: zone.id_zona,
    label: zone.nombre_zona,
    id: zone.id_zona,
    nombre: zone.nombre_zona,
  }));
};

export const getEquiposOptions = async (filters?: {
  id_cliente?: number;
  id_sucursal?: number;
  id_area?: number;
  estado?: string;
  search?: string;
}): Promise<SelectOption<number>[]> => {
  const response = await api.get<{
    data: { id_equipo: number; nombre_equipo: string }[];
  }>("/equipos/options", {
    // El backend rechaza `id_trabajador` en este endpoint (400). Solo se
    // envían los filtros declarados por `GetEquipoOptionsQueryDto`.
    params: {
      id_cliente: filters?.id_cliente,
      id_sucursal: filters?.id_sucursal,
      id_area: filters?.id_area,
      estado: filters?.estado,
      search: filters?.search,
    },
  });

  const equiposArray = response.data.data;

  return equiposArray.map((eq) => ({
    value: eq.id_equipo,
    label: eq.nombre_equipo,
  }));
};
