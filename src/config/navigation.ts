// src/config/navigation.ts
import {
  LayoutGrid,
  User,
  Users,
  Building2,
  MapPin,
  Laptop,
  Cpu,
  Boxes,
  Package,
  Ticket,
  CalendarDays,
  LucideIcon,
} from "lucide-react";
import type { Role } from "@/types/roles";

// Interfaz para los elementos de navegación
export interface NavItem {
  title: string;
  path: string;
  icon: LucideIcon;
  roles: Role[];
}

// Definición del menú de navegación con rutas y roles permitidos.
// Los roles usan siempre el nombre canónico del frontend (SOPORTE_REMOTO).
export const NAVIGATION_MENU: NavItem[] = [
  {
    title: "Dashboard",
    path: "/dashboard", // Nota: Esto se ajustará de manera dinámica o por rol abajo
    icon: LayoutGrid,
    roles: [
      "ADMINISTRADOR",
      "SOPORTE_REMOTO",
      "SOPORTE_INSITU",
      "CLIENTE_EMPRESA",
      "CLIENTE_SUCURSAL",
      "CLIENTE_TRABAJADOR",
    ],
  },
  {
    title: "Usuarios",
    path: "/usuarios",
    icon: User,
    // Solo los módulos que ya exponen la ruta `usuarios`.
    roles: ["ADMINISTRADOR", "CLIENTE_EMPRESA", "CLIENTE_SUCURSAL"],
  },
  {
    title: "Clientes",
    path: "/clientes",
    icon: Users,
    roles: ["ADMINISTRADOR"],
  },
  {
    title: "Sucursales",
    path: "/sucursales",
    icon: MapPin,
    roles: ["ADMINISTRADOR"],
  },
  {
    title: "Áreas",
    path: "/areas",
    icon: Building2,
    roles: ["ADMINISTRADOR"],
  },
  {
    title: "Equipos",
    path: "/equipos",
    icon: Laptop,
    // Solo los módulos que ya exponen la ruta `equipos`.
    roles: [
      "ADMINISTRADOR",
      "SOPORTE_REMOTO",
      "SOPORTE_INSITU",
      "CLIENTE_TRABAJADOR",
    ],
  },
  {
    title: "Hardware",
    path: "/hardware",
    icon: Cpu,
    roles: ["ADMINISTRADOR", "SOPORTE_REMOTO", "SOPORTE_INSITU"],
  },
  {
    title: "Software",
    path: "/software",
    icon: Boxes,
    roles: ["ADMINISTRADOR", "SOPORTE_REMOTO", "SOPORTE_INSITU"],
  },
  {
    title: "Planes",
    path: "/planes",
    icon: Package,
    roles: ["ADMINISTRADOR"],
  },
  {
    title: "Tickets",
    path: "/tickets",
    icon: Ticket,
    // Solo los módulos que ya exponen la ruta `tickets`.
    roles: ["ADMINISTRADOR", "SOPORTE_REMOTO", "CLIENTE_TRABAJADOR"],
  },
  {
    title: "Cronograma de Citas",
    path: "/cronograma-citas",
    icon: CalendarDays,
    // Solo los módulos que ya exponen la ruta `cronograma-citas`.
    roles: [
      "ADMINISTRADOR",
      "SOPORTE_REMOTO",
      "SOPORTE_INSITU",
      "CLIENTE_TRABAJADOR",
    ],
  },
];
