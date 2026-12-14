/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useMemo, useCallback } from "react";
import { SelectOption } from "../types/select-option.types";
import {
  getRolesOptions,
  getClientesOptions,
  getSucursalesOptions,
  getAreasOptions,
  getPlanesOptions,
  getTrabajadoresOptions,
  GetTrabajadoresOptionsParams,
  getZonasOptions,
  getEquiposOptions,
} from "../services/catalog.service";
import { getHardwareOptions as fetchHardwareOptionsApi } from "@/services/hardware/hardware.service";
import { getSoftwareOptions as fetchSoftwareOptionsApi } from "@/services/software/software.service";
import {
  GetHardwareOptionsParams,
  HardwareOptionItem,
} from "@/types/hardware/hardware.types";
import {
  GetSoftwareOptionsParams,
  SoftwareOptionItem,
} from "@/types/software/software.type";

export const useCatalogOptions = () => {
  // Listas de opciones para los desplegables
  const [roles, setRoles] = useState<SelectOption<number>[]>([]);
  const [clientes, setClientes] = useState<SelectOption<number>[]>([]);
  const [sucursales, setSucursales] = useState<SelectOption<number>[]>([]);
  const [areas, setAreas] = useState<SelectOption<number>[]>([]);
  const [planes, setPlanes] = useState<SelectOption<number>[]>([]);
  const [trabajadores, setTrabajadores] = useState<SelectOption<number>[]>([]);
  const [soportes, setSoportes] = useState<SelectOption<number>[]>([]);
  const [soportesInsitu, setSoportesInsitu] = useState<SelectOption<number>[]>(
    [],
  );
  const [zonas, setZonas] = useState<SelectOption<number>[]>([]);
  const [equipos, setEquipos] = useState<SelectOption<number>[]>([]);

  // Opciones crudas y select de Hardware / Software
  const [rawHardwareOptions, setRawHardwareOptions] = useState<
    HardwareOptionItem[]
  >([]);
  const [hardwareOptions, setHardwareOptions] = useState<
    SelectOption<number>[]
  >([]);
  const [rawSoftwareOptions, setRawSoftwareOptions] = useState<
    SoftwareOptionItem[]
  >([]);
  const [softwareOptions, setSoftwareOptions] = useState<
    SelectOption<number>[]
  >([]);

  // Estados para controlar las dependencias en cascada
  const [selectedClienteId, setSelectedClienteId] = useState<number | null>(
    null,
  );
  const [selectedSucursalId, setSelectedSucursalId] = useState<number | null>(
    null,
  );
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);
  const [selectedTrabajadorId, setSelectedTrabajadorId] = useState<
    number | null
  >(null);

  // Estados de carga
  const [loadingRoles, setLoadingRoles] = useState<boolean>(false);
  const [loadingClientes, setLoadingClientes] = useState<boolean>(false);
  const [loadingSucursales, setLoadingSucursales] = useState<boolean>(false);
  const [loadingAreas, setLoadingAreas] = useState<boolean>(false);
  const [loadingPlanes, setLoadingPlanes] = useState<boolean>(false);
  const [loadingTrabajadores, setLoadingTrabajadores] =
    useState<boolean>(false);
  const [loadingSoportes, setLoadingSoportes] = useState<boolean>(false);
  const [loadingSoportesInsitu, setLoadingSoportesInsitu] =
    useState<boolean>(false);
  const [loadingZonas, setLoadingZonas] = useState<boolean>(false);
  const [loadingEquipos, setLoadingEquipos] = useState<boolean>(false);
  const [loadingHardwareOptions, setLoadingHardwareOptions] =
    useState<boolean>(false);
  const [loadingSoftwareOptions, setLoadingSoftwareOptions] =
    useState<boolean>(false);

  // 1. Cargar catálogos independientes al montar (Roles, Clientes y Planes)
  useEffect(() => {
    let isMounted = true;

    const fetchInitialCatalogs = async () => {
      setLoadingRoles(true);
      setLoadingClientes(true);
      setLoadingPlanes(true);
      try {
        const [rolesData, clientesData, planesData] = await Promise.all([
          getRolesOptions(),
          getClientesOptions(),
          getPlanesOptions(),
        ]);

        if (isMounted) {
          setRoles(rolesData || []);
          setClientes(clientesData || []);
          setPlanes(planesData || []);
        }
      } catch (error) {
        console.error("Error al cargar catálogos iniciales", error);
      } finally {
        if (isMounted) {
          setLoadingRoles(false);
          setLoadingClientes(false);
          setLoadingPlanes(false);
        }
      }
    };

    fetchInitialCatalogs();

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Cargar sucursales en cascada cuando cambia el cliente seleccionado
  useEffect(() => {
    let isMounted = true;

    if (!selectedClienteId) {
      setSucursales([]);
      setAreas([]);
      setTrabajadores([]);
      setSelectedSucursalId(null);
      setSelectedAreaId(null);
      return;
    }

    const fetchSucursales = async () => {
      setLoadingSucursales(true);
      try {
        const data = await getSucursalesOptions(selectedClienteId);
        if (isMounted) {
          setSucursales(data || []);
        }
      } catch (error) {
        console.error("Error al cargar sucursales", error);
      } finally {
        if (isMounted) {
          setLoadingSucursales(false);
        }
      }
    };

    fetchSucursales();

    return () => {
      isMounted = false;
    };
  }, [selectedClienteId]);

  // 3. Cargar áreas en cascada cuando cambia la sucursal seleccionada
  useEffect(() => {
    let isMounted = true;

    if (!selectedSucursalId) {
      setAreas([]);
      setSelectedAreaId(null);
      return;
    }

    const fetchAreas = async () => {
      setLoadingAreas(true);
      try {
        const data = await getAreasOptions(selectedSucursalId);
        if (isMounted) {
          setAreas(data || []);
        }
      } catch (error) {
        console.error("Error al cargar áreas", error);
      } finally {
        if (isMounted) {
          setLoadingAreas(false);
        }
      }
    };

    fetchAreas();

    return () => {
      isMounted = false;
    };
  }, [selectedSucursalId]);

  // 4. Cargar trabajadores generales cuando se selecciona un cliente, sucursal o área
  useEffect(() => {
    let isMounted = true;

    if (!selectedClienteId && !selectedSucursalId) {
      setTrabajadores([]);
      return;
    }

    const fetchTrabajadores = async () => {
      setLoadingTrabajadores(true);
      try {
        const data = await getTrabajadoresOptions({
          id_cliente: selectedClienteId ?? undefined,
          id_sucursal: selectedSucursalId ?? undefined,
          id_area: selectedAreaId ?? undefined,
        });
        if (isMounted) {
          setTrabajadores(data || []);
        }
      } catch (error) {
        console.error("Error al cargar trabajadores", error);
      } finally {
        if (isMounted) {
          setLoadingTrabajadores(false);
        }
      }
    };

    fetchTrabajadores();

    return () => {
      isMounted = false;
    };
  }, [selectedClienteId, selectedSucursalId, selectedAreaId]);

  // 5. Función para consultar explícitamente usuarios con rol de Soporte Técnico
  const getSoportesOptions = useCallback(
    async (extraParams?: GetTrabajadoresOptionsParams) => {
      setLoadingSoportes(true);
      try {
        const data = await getTrabajadoresOptions({
          ...extraParams,
          rol: "SOPORTE_TECNICO",
        });
        setSoportes(data || []);
        return data || [];
      } catch (error) {
        console.error("Error al cargar usuarios de soporte técnico", error);
        return [];
      } finally {
        setLoadingSoportes(false);
      }
    },
    [],
  );

  // 5b. Función para consultar explícitamente usuarios con rol de Soporte In-Situ
  const getSoportesInsituOptions = useCallback(
    async (extraParams?: GetTrabajadoresOptionsParams) => {
      setLoadingSoportesInsitu(true);
      try {
        const data = await getTrabajadoresOptions({
          ...extraParams,
          rol: "SOPORTE_INSITU",
        });
        setSoportesInsitu(data || []);
        return data || [];
      } catch (error) {
        console.error("Error al cargar usuarios de soporte In-Situ", error);
        return [];
      } finally {
        setLoadingSoportesInsitu(false);
      }
    },
    [],
  );

  // 6. Cargar equipos en cascada cuando cambia el área o el trabajador seleccionado
  useEffect(() => {
    let isMounted = true;

    if (!selectedAreaId) {
      setEquipos([]);
      return;
    }

    const fetchEquipos = async () => {
      setLoadingEquipos(true);
      try {
        // `GET /equipos/options` no admite `id_trabajador`; solo se acota por
        // área. Si se necesita "equipos de un trabajador", usar el listado y
        // filtrar en cliente (ver useTrabajadorEquipos).
        const data = await getEquiposOptions({
          id_area: selectedAreaId ?? undefined,
        });
        if (isMounted) {
          setEquipos(data || []);
        }
      } catch (error) {
        console.error("Error al cargar equipos", error);
      } finally {
        if (isMounted) {
          setLoadingEquipos(false);
        }
      }
    };

    fetchEquipos();

    return () => {
      isMounted = false;
    };
  }, [selectedAreaId]);

  // 7. Cargar zonas
  useEffect(() => {
    let isMounted = true;

    const fetchZonas = async () => {
      setLoadingZonas(true);
      try {
        const data = await getZonasOptions();
        if (isMounted) {
          setZonas(data || []);
        }
      } catch (error) {
        console.error("Error al cargar zonas", error);
      } finally {
        if (isMounted) {
          setLoadingZonas(false);
        }
      }
    };

    fetchZonas();
    return () => {
      isMounted = false;
    };
  }, []);

  // 8. Consultar opciones reducidas de hardware (GET /hardware/options)
  const getHardwareOptions = useCallback(
    async (params?: GetHardwareOptionsParams) => {
      setLoadingHardwareOptions(true);
      try {
        const data = await fetchHardwareOptionsApi(params);
        setRawHardwareOptions(data);
        const mapped: SelectOption<number>[] = data.map((item) => ({
          value: item.id_hardware,
          label: `${item.marca_modelo} · SN: ${item.numero_serie}`,
        }));
        setHardwareOptions(mapped);
        return data;
      } catch (error) {
        console.error("Error al cargar opciones de hardware", error);
        setRawHardwareOptions([]);
        setHardwareOptions([]);
        return [];
      } finally {
        setLoadingHardwareOptions(false);
      }
    },
    [],
  );

  // 9. Consultar opciones reducidas de software por sucursal (GET /software/options)
  const getSoftwareOptions = useCallback(
    async (params: GetSoftwareOptionsParams) => {
      if (!params?.id_sucursal) {
        setRawSoftwareOptions([]);
        setSoftwareOptions([]);
        return [];
      }

      setLoadingSoftwareOptions(true);
      try {
        const data = await fetchSoftwareOptionsApi({
          id_sucursal: params.id_sucursal,
          solo_disponibles: params.solo_disponibles ?? true,
        });
        const list = Array.isArray(data) ? data : [];
        setRawSoftwareOptions(list);
        const mapped: SelectOption<number>[] = list.map((item: any) => {
          const idVal = item.id ?? item.id_software;
          const nameVal = item.nombre ?? item.nombre_software ?? "Software";
          const usadas = item.licencias_usadas;
          const limite = item.limite_equipos;

          return {
            value: Number(idVal),
            label:
              typeof usadas === "number" && typeof limite === "number"
                ? `${nameVal} (${usadas}/${limite})`
                : nameVal,
          };
        });
        setSoftwareOptions(mapped);
        return list;
      } catch (error) {
        console.error("Error al cargar opciones de software", error);
        setRawSoftwareOptions([]);
        setSoftwareOptions([]);
        return [];
      } finally {
        setLoadingSoftwareOptions(false);
      }
    },
    [],
  );

  const loading = useMemo(
    () => ({
      roles: loadingRoles,
      clientes: loadingClientes,
      sucursales: loadingSucursales,
      areas: loadingAreas,
      planes: loadingPlanes,
      trabajadores: loadingTrabajadores,
      soportes: loadingSoportes,
      soportesInsitu: loadingSoportesInsitu,
      zonas: loadingZonas,
      equipos: loadingEquipos,
      hardwareOptions: loadingHardwareOptions,
      softwareOptions: loadingSoftwareOptions,
    }),
    [
      loadingRoles,
      loadingClientes,
      loadingSucursales,
      loadingAreas,
      loadingPlanes,
      loadingTrabajadores,
      loadingSoportes,
      loadingSoportesInsitu,
      loadingZonas,
      loadingEquipos,
      loadingHardwareOptions,
      loadingSoftwareOptions,
    ],
  );

  return {
    roles,
    clientes,
    sucursales,
    areas,
    planes,
    trabajadores,
    soportes,
    soportesInsitu,
    zonas,
    equipos,
    hardwareOptions,
    rawHardwareOptions,
    softwareOptions,
    rawSoftwareOptions,
    getSoportesOptions,
    getSoportesInsituOptions,
    getHardwareOptions,
    getSoftwareOptions,
    setSoportesInsitu,
    setSelectedClienteId,
    setSelectedSucursalId,
    setSelectedAreaId,
    selectedTrabajadorId,
    setSelectedTrabajadorId,
    loading,
  };
};
