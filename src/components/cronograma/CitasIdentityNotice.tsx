import { CalendarX2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface CitasIdentityNoticeProps {
  title?: string;
  description?: string;
}

/**
 * Estado mostrado cuando la sesión no expone el ID del técnico necesario
 * para acotar el listado de citas. Evita consultar `GET /citas-soporte`
 * sin filtro y exponer citas de otros técnicos.
 */
export const CitasIdentityNotice = ({
  title = "No se pudo identificar tu usuario de soporte técnico.",
  description = "Vuelve a iniciar sesión para consultar las citas que tienes asignadas.",
}: CitasIdentityNoticeProps) => (
  <div className="p-6 bg-slate-50/50 min-h-screen">
    <Card className="rounded-2xl border-slate-200/80 shadow-sm">
      <CardContent className="p-10 flex flex-col items-center justify-center gap-2 text-center">
        <CalendarX2 className="h-6 w-6 text-slate-400" />
        <p className="text-sm font-extrabold text-slate-800">{title}</p>
        <p className="text-xs font-medium text-slate-500 max-w-md">
          {description}
        </p>
      </CardContent>
    </Card>
  </div>
);
