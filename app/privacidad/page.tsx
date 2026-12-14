import type { Metadata } from "next";
import { PublicInformationPage } from "@/components/public-information-page";

export const metadata: Metadata = {
  title: "Privacidad | Paessed",
  robots: { index: false },
};

export default function PrivacyPage() {
  return (
    <PublicInformationPage title="Privacidad">
      <p className="text-sm font-semibold">Borrador para revisión antes del lanzamiento</p>
      <section>
        <h2>Datos en tu navegador</h2>
        <p>Paessed guarda configuraciones y actividad de estudio en el navegador. Los archivos de ensayos que importas, sus recursos y los trazos que dibujas permanecen en el dispositivo donde los usaste. Desde «Datos locales» puedes exportar un respaldo.</p>
      </section>
      <section>
        <h2>Cuenta y sincronización</h2>
        <p>Si usas una cuenta, Paessed utiliza tu correo para el acceso y guarda cookies de sesión. La sincronización envía actividad y referencias de estudio para recuperar el progreso compatible en otro dispositivo. Puedes gestionar la cuenta desde tu perfil.</p>
      </section>
      <section>
        <h2>Reportes de problemas</h2>
        <p>Cuando envías un reporte, Paessed recibe la descripción y los datos del dispositivo que completaste, junto con el contacto o la captura que hayas decidido adjuntar. El equipo usa esa información para investigar el problema y responder si dejaste un contacto.</p>
      </section>
    </PublicInformationPage>
  );
}
