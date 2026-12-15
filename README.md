# Sistema HelpDesk — Frontend Web

Aplicación web empresarial construida con **React + TypeScript + Vite** para la gestión integral de soporte técnico, mesa de ayuda, inventario y hoja de vida de activos tecnológicos (equipos, hardware y software), administración de clientes/sucursales, cronograma de visitas en campo y chat en tiempo real por ticket.

## Tabla de Contenidos

- [Descripción General](#descripción-general)
- [Stack Tecnológico](#stack-tecnológico)
- [Arquitectura del Frontend](#arquitectura-del-frontend)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Módulos y Vistas por Rol](#módulos-y-vistas-por-rol)
- [Roles y Rutas del Sistema](#roles-y-rutas-del-sistema)
- [Instalación y Ejecución](#instalación-y-ejecución)
- [Variables de Entorno](#variables-de-entorno)
- [Scripts Disponibles](#scripts-disponibles)

---

## Descripción General

El frontend de **HelpDesk** ofrece interfaces especializadas y protegidas según el perfil del usuario autenticado:

- **Dashboards Operativos por Rol:** Indicadores clave (KPIs), colas de trabajo, flujo semanal de tickets/citas, alertas de vencimiento de licencias y avisos importantes.
- **Gestión de Activos y Hoja de Vida:** Control de equipos de cómputo, instalación/reemplazo de componentes de hardware, bóveda de software/licencias y trazabilidad histórica por equipo.
- **Ciclo Completo de Tickets y Chat en Vivo:** Creación, seguimiento, derivación a soporte en campo, cierre/reapertura y mensajería instantánea vía WebSockets (`Socket.IO`).
- **Cronograma de Citas In-Situ:** Calendario interactivo, línea de tiempo de visitas y gestión de estados en campo (`Pendiente`, `En_Camino`, `Completada`, `Reprogramada`, `Cancelada`).

---

## Stack Tecnológico

| Capa / Función               | Tecnología                                                    |
| :--------------------------- | :------------------------------------------------------------ |
| **Framework UI**             | React 19 + TypeScript                                         |
| **Bundler / Dev Server**     | Vite                                                          |
| **Estilos y Componentes**    | Tailwind CSS + shadcn/ui (Radix / Base UI) + Lucide Icons     |
| **Enrutamiento**             | React Router DOM (`ProtectedRoute` + rutas modulares por rol) |
| **Estado Servidor / Caché**  | TanStack Query (React Query)                                  |
| **Formularios y Validación** | React Hook Form + Zod                                         |
| **Cliente HTTP**             | Axios (con interceptores JWT)                                 |
| **Tiempo Real**              | Socket.IO Client                                              |
| **Gráficos y Mapas**         | Recharts + Integración de Mapas para Sucursales               |
| **Gestor de Paquetes**       | `pnpm`                                                        |

---

## Arquitectura del Frontend

El proyecto sigue una **Arquitectura Modular basada en Características (_Feature-Based Architecture_)** con separación clara entre dominio/tipos, acceso a datos, estado asíncrono y presentación:

```text
┌─────────────────────────────────────────────────────────────────┐
│                     PRESENTATION (UI / PAGES)                   │
│   modules/<rol>/pages · modules/<rol>/components · components/  │
└───────────────────────────────┬─────────────────────────────────┘
                                │ consume
┌───────────────────────────────▼─────────────────────────────────┐
│                  APPLICATION STATE (HOOKS / CONTEXT)            │
│   AuthContext · hooks/<dominio> (Queries & Mutations) · Zod     │
└───────────────────────────────┬─────────────────────────────────┘
                                │ invoca
┌───────────────────────────────▼─────────────────────────────────┐
│                   INFRASTRUCTURE (SERVICES / LIB)               │
│   services/<dominio> · lib/axios.ts · lib/socket.ts · config/   │
└─────────────────────────────────────────────────────────────────┘
```

### Principios clave aplicados:

- **Aislamiento por Rol (`src/modules/`):** Cada perfil operativo cuenta con sus propias rutas, páginas, componentes de dashboard, hooks y adaptadores de respuesta.
- **Capa de Servicios Desacoplada (`src/services/`):** Todas las peticiones HTTP pasan por una instancia centralizada de Axios (`src/lib/axios.ts`) que adjunta automáticamente el token JWT y normaliza errores.
- **Validación Estricta (`src/schema/`):** Esquemas Zod reutilizables para formularios de creación, edición y transiciones de estado.
- **Componentes Reutilizables (`src/components/`):** Tablas paginadas, barras de filtros, modales de confirmación, formularios de inventario y primitivas UI en `components/ui/`.

---

## Estructura del Proyecto

```text
HelpDesk-FrontEnd/
├── public/                  # Recursos estáticos e íconos SVG
├── src/
│   ├── components/          # Componentes transversales y de gestión
│   │   ├── area/            # Modales y formularios de Áreas
│   │   ├── cliente/         # Modales y formularios de Clientes
│   │   ├── cronograma/      # Calendario, timeline y modales de Citas In-Situ
│   │   ├── equipos/         # Hoja de vida, montaje/reemplazo de piezas y software
│   │   ├── hardware/        # Gestión y transiciones de estado de Hardware
│   │   ├── layout/          # MainLayout, AppSidebar y Header dinámico por rol
│   │   ├── software/        # Bóveda de licencias y gestión de Software
│   │   ├── sucursal/        # Gestión de Sucursales y selector de ubicación en mapa
│   │   ├── table/           # DataTableContainer, filtros, paginación y badges
│   │   ├── ticket/          # Creación, derivación, cierre y chat de Tickets
│   │   ├── ui/              # Componentes base (shadcn/ui)
│   │   └── usuario/         # Gestión de Usuarios
│   ├── config/              # Configuración de API, navegación y permisos por rol
│   ├── context/             # AuthContext y AuthProvider (sesión y JWT)
│   ├── hooks/               # Hooks de React Query (queries y mutations por dominio)
│   ├── lib/                 # Instancia Axios, cliente Socket.IO y utilidades
│   ├── modules/             # Módulos aislados por perfil de usuario
│   │   ├── administrador/   # Dashboard general, CRUDs maestros y planes
│   │   ├── auth/            # Login, confirmación de registro y recuperación de clave
│   │   ├── cliente_empresa/ # Vistas y rutas para Cliente Empresa
│   │   ├── cliente_sucursal/# Vistas y rutas para Encargado de Sucursal
│   │   ├── cliente_trabajador/ # Dashboard del trabajador, equipos y mis tickets
│   │   ├── soporte_insitu/  # Dashboard de campo, visitas de hoy y cronograma
│   │   └── soporte_remoto/  # Dashboard técnico remoto, cola de tickets y derivaciones
│   ├── router/              # AppRouter y ProtectedRoute (guardia de autenticación/rol)
│   ├── schema/              # Esquemas de validación Zod por entidad
│   ├── services/            # Clientes HTTP por dominio contra el Backend API
│   ├── shared/              # Hooks, servicios y tipos compartidos (catálogos/opciones)
│   ├── types/               # Interfaces y tipos TypeScript globales
│   ├── App.tsx              # Componente raíz
│   └── main.tsx             # Punto de entrada de React
├── components.json          # Configuración de shadcn/ui
├── tailwind.config.js       # Configuración de Tailwind CSS
├── vite.config.ts           # Configuración de Vite
└── package.json
```

---

## Módulos y Vistas por Rol

- **`auth`:** Inicio de sesión, validación de cuenta mediante token, solicitud y restablecimiento de contraseña y página de acceso no autorizado (`/unauthorized`).
- **`administrador`:** Panel ejecutivo con KPIs globales, incidencias por cliente, citas del día, volumen de requerimientos, alertas de vencimiento de licencias y administración completa de usuarios, clientes, sucursales, áreas, planes e inventario.
- **`soporte_remoto`:** Panel de atención remota con cola de trabajo priorizada, chats activos, seguimiento de derivaciones a soporte en campo y flujo semanal de resolución.
- **`soporte_insitu`:** Panel operativo de trabajo en campo con agenda de visitas programadas, estado en ruta, historial semanal en campo y gestión de activos.
- **`cliente_trabajador`:** Portal de autoservicio para reportar incidencias, consultar el técnico asignado y la visita programada, revisar avisos importantes y visualizar su equipo asignado.
- **`cliente_empresa` & `cliente_sucursal`:** Vistas orientadas a la supervisión corporativa y por sede cliente.

---

## Roles y Rutas del Sistema

El acceso a cada sección está controlado por `ProtectedRoute` y mapeado desde el rol incluido en el JWT del usuario:

| Rol Backend              | Rol Frontend         | Ruta Base             | Alcance Principal                                                                            |
| :----------------------- | :------------------- | :-------------------- | :------------------------------------------------------------------------------------------- |
| **`ADMINISTRADOR`**      | `ADMINISTRADOR`      | `/admin`              | Gestión integral de la plataforma, maestros, inventario global, planes y métricas generales. |
| **`SOPORTE_TECNICO`**    | `SOPORTE_REMOTO`     | `/soporte-tecnico`    | Atención remota de tickets, chat en vivo con usuarios y derivación a soporte en campo.       |
| **`SOPORTE_INSITU`**     | `SOPORTE_INSITU`     | `/soporte-insitu`     | Ejecución de visitas técnicas presenciales, actualización de citas y soporte físico.         |
| **`CLIENTE_EMPRESA`**    | `CLIENTE_EMPRESA`    | `/cliente-empresa`    | Supervisión global de la empresa cliente, sucursales, contratos e incidencias.               |
| **`CLIENTE_SUCURSAL`**   | `CLIENTE_SUCURSAL`   | `/cliente-sucursal`   | Supervisión operativa de equipos, áreas e incidencias dentro de su sucursal.                 |
| **`CLIENTE_TRABAJADOR`** | `CLIENTE_TRABAJADOR` | `/cliente-trabajador` | Creación y seguimiento de tickets propios, chat con soporte y consulta de equipo asignado.   |

---

## Instalación y Ejecución

### 1. Clonar e instalar dependencias

Se recomienda utilizar **`pnpm`** para respetar las versiones exactas de `pnpm-lock.yaml`:

```bash
git clone <URL_DEL_REPOSITORIO>
cd HelpDesk-FrontEnd
pnpm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto tomando como referencia la sección [Variables de Entorno](#variables-de-entorno).

### 3. Iniciar el servidor de desarrollo

```bash
pnpm dev
```

La aplicación quedará disponible habitualmente en `http://localhost:5173`.

---

## Variables de Entorno

Ejemplo de configuración para entorno local (`.env`):

```env
# URL base del Backend API (NestJS)
VITE_API_URL=http://localhost:3000

```

---

## Scripts Disponibles

```bash
# Servidor de desarrollo
pnpm dev

# Verificación de tipos TypeScript y compilación de producción
pnpm build

```
